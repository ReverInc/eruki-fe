<script lang="ts">
	import { onDestroy, onMount, tick } from 'svelte';
	import {
		ArrowsInIcon,
		ArrowsOutIcon,
		FilmStripIcon,
		PauseIcon,
		PlayIcon,
		SkipBackIcon,
		SkipForwardIcon,
		SpeakerHighIcon,
		SpeakerXIcon,
		SpinnerGapIcon
	} from 'phosphor-svelte';
	import { HlsController, type HlsCtor, type QualityLevel } from './hls-controller';
	import { fetchTrackBlobUrl, isAiTrack, isThumbnailTrack, pickDefaultIndex } from './subtitles';
	import { skipTarget, type SkipRange } from './skip';
	import QualityMenu from './QualityMenu.svelte';
	import SubtitleMenu from './SubtitleMenu.svelte';
	import { proxyUrl } from '$lib/api/client';
	import type { StreamResponse, SubtitleTrack } from '$lib/api/schemas/stream';
	import { getPref, setPref } from '$lib/features/watch/prefs';
	import { formatClock } from '$lib/domain/progress';
	import { recordProgress } from '$lib/features/history/history-service';

	// Deviation from the plan's compact prop list: `serverIndex`, `onPrev` and `onNext`
	// are added because the task's own Controls/Source bullets require per-server
	// re-attach and prev/next overlay buttons, neither of which are implementable
	// without them. Undefined onPrev/onNext simply hide the corresponding overlay
	// button (the page passes them only when a neighbouring episode exists).
	let {
		stream,
		animeId,
		episodeNumber,
		category,
		title,
		coverImage,
		durationHint = null,
		startAt = 0,
		serverIndex = 0,
		autoplay,
		autoskip,
		autonext: _autonext,
		onEnded,
		onPrev,
		onNext
	}: {
		stream: StreamResponse | null;
		animeId: number;
		episodeNumber: number;
		category: 'sub' | 'dub';
		title: string;
		coverImage: string | null;
		durationHint?: number | null;
		startAt?: number;
		serverIndex?: number;
		autoplay: boolean;
		autoskip: boolean;
		autonext: boolean;
		onEnded?: () => void;
		onPrev?: () => void;
		onNext?: () => void;
	} = $props();

	let containerEl: HTMLDivElement | undefined = $state();
	let videoEl: HTMLVideoElement | undefined = $state();

	let playing = $state(false);
	let currentTime = $state(0);
	let duration = $state(0);
	let bufferedEnd = $state(0);
	let buffering = $state(false);
	let hadStream = $state(false); // true once a stream has ever been provided; keeps <video> mounted across refetch-induced nulls
	let showControls = $state(true);
	let isFullscreen = $state(false);
	let theaterMode = $state(false);
	let volume = $state(1);
	let muted = $state(false);
	let prevVolume = 1;

	let hlsReady = $state(false);
	let HlsImpl: HlsCtor | null = null;
	let controller: HlsController | null = null;
	let lastAttachedUrl = '';
	let lastVideoEl: HTMLVideoElement | undefined;
	let lastEpisodeKey = '';
	let pendingSeek: number | null = null;
	let retryTimer: ReturnType<typeof setTimeout> | undefined;
	let hideControlsTimer: ReturnType<typeof setTimeout> | undefined;
	let heartbeatTimer: ReturnType<typeof setInterval> | undefined;

	let levels: QualityLevel[] = $state([]);
	let selectedQuality: number | 'auto' = $state('auto');
	let activeLevelIndex = $state(-1);

	let subtitleTracks: SubtitleTrack[] = $state([]);
	let subtitleBlobs: (string | null)[] = $state([]);
	let selectedSubtitle = $state(-1);
	let subtitleLocked = false; // set once by a manual pick; persists for this component's lifetime (episode switches never remount it)
	let autoPickSettled = false; // true once the server-default track has been auto-picked; stops further upgrades
	let trackEpoch = $state(0); // bumped on every source re-attach so <track> elements remount and re-parse cues
	let subtitleKey = '';

	const sourceUrl = $derived(
		stream && stream.sources.length > 0
			? proxyUrl((stream.sources[serverIndex] ?? stream.sources[0]).url)
			: ''
	);
	const introRange = $derived((stream?.skipIntro ?? null) as SkipRange);
	const outroRange = $derived((stream?.skipOutro ?? null) as SkipRange);
	const showSkipIntro = $derived(!!introRange && currentTime >= introRange[0] && currentTime < introRange[1]);
	const showSkipOutro = $derived(!!outroRange && currentTime >= outroRange[0] && currentTime < outroRange[1]);
	const progressPct = $derived(duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0);
	const bufferedPct = $derived(duration > 0 ? Math.min(100, (bufferedEnd / duration) * 100) : 0);
	const subtitleMenuTracks = $derived(
		subtitleTracks
			.map((t, i) => ({
				index: i,
				label: t.label || t.language || `Track ${i + 1}`,
				isAI: isAiTrack(t),
				ready: subtitleBlobs[i] != null
			}))
			.filter((t) => t.ready)
	);

	function qualityLabel(height: number): string {
		if (height >= 2160) return '4K';
		if (height >= 1080) return '1080p';
		if (height >= 720) return '720p';
		if (height >= 480) return '480p';
		return `${height}p`;
	}

	function buildController(): HlsController {
		return new HlsController(HlsImpl, {
			onManifestParsed: handleManifestParsed,
			onLevelSwitched: (index) => {
				activeLevelIndex = index;
			},
			onFatalError: handleFatalError
		});
	}

	function attachSource(url: string): void {
		if (!videoEl || !url) return;
		clearTimeout(retryTimer);
		// A fresh episode honours the resume-point prop once; a same-episode
		// re-attach (server switch) instead carries over the position the user
		// was already at, so swapping servers mid-episode doesn't jump back.
		const episodeKey = `${animeId}:${episodeNumber}`;
		if (episodeKey !== lastEpisodeKey) {
			lastEpisodeKey = episodeKey;
			pendingSeek = startAt > 0 ? startAt : null;
		} else {
			pendingSeek = videoEl.currentTime > 0 ? videoEl.currentTime : null;
		}
		controller = controller ?? buildController();
		controller.attach(videoEl, url);
	}

	function handleFatalError(): void {
		clearTimeout(retryTimer);
		retryTimer = setTimeout(() => attachSource(sourceUrl), 1500);
	}

	function handleManifestParsed(parsedLevels: QualityLevel[]): void {
		levels = parsedLevels;
		activeLevelIndex = parsedLevels[0]?.index ?? -1;
		const pref = getPref('pref:quality', 'auto');
		const targetHeight = pref === 'auto' ? null : parseInt(pref, 10);
		const match = targetHeight !== null ? parsedLevels.find((l) => l.height === targetHeight) : undefined;
		if (match) {
			selectedQuality = match.index;
			controller?.setQuality(match.index);
		} else {
			selectedQuality = 'auto';
			controller?.setQuality('auto');
		}
		applyStartAndAutoplay();
	}

	function handleSelectQuality(level: number | 'auto'): void {
		selectedQuality = level;
		controller?.setQuality(level);
		if (level === 'auto') {
			setPref('pref:quality', 'auto');
			return;
		}
		const found = levels.find((l) => l.index === level);
		if (found) setPref('pref:quality', qualityLabel(found.height));
	}

	function applyStartAndAutoplay(): void {
		if (!videoEl) return;
		if (pendingSeek !== null) {
			videoEl.currentTime = pendingSeek;
			pendingSeek = null;
		}
		if (autoplay) videoEl.play().catch(() => {});
	}

	async function loadSubtitles(tracks: SubtitleTrack[]): Promise<void> {
		for (const b of subtitleBlobs) if (b) URL.revokeObjectURL(b);
		subtitleTracks = tracks;
		subtitleBlobs = tracks.map(() => null);
		autoPickSettled = false;
		trackEpoch += 1;

		await Promise.allSettled(
			tracks.map(async (t, i) => {
				const blobUrl = await fetchTrackBlobUrl(t, fetch, proxyUrl, (text) =>
					URL.createObjectURL(new Blob([text], { type: 'text/vtt' }))
				);
				if (!blobUrl) return;
				subtitleBlobs[i] = blobUrl;
				subtitleBlobs = [...subtitleBlobs];
				await tick();
				autoPickSubtitle();
			})
		);
		applyTrackModes();
	}

	function autoPickSubtitle(): void {
		if (subtitleLocked || autoPickSettled) {
			applyTrackModes();
			return;
		}
		const validFlags = subtitleBlobs.map((b) => b !== null);
		const idx = pickDefaultIndex(subtitleTracks, validFlags);
		if (idx < 0) return;
		selectedSubtitle = idx;
		if (subtitleTracks[idx]?.default) autoPickSettled = true;
		applyTrackModes();
	}

	function selectSubtitle(index: number): void {
		subtitleLocked = true;
		selectedSubtitle = index;
		applyTrackModes();
	}

	function applyTrackModes(): void {
		if (!videoEl) return;
		const trackEls = Array.from(videoEl.querySelectorAll('track'));
		for (let i = 0; i < videoEl.textTracks.length; i++) {
			const track = videoEl.textTracks[i];
			const el = trackEls.find((e) => e.track === track);
			const idx = el ? Number(el.dataset.idx ?? -1) : i;
			try {
				track.mode = idx === selectedSubtitle ? 'showing' : 'disabled';
			} catch {
				/* ignore */
			}
		}
	}

	function resetControlsTimer(): void {
		clearTimeout(hideControlsTimer);
		showControls = true;
		if (playing) hideControlsTimer = setTimeout(() => (showControls = false), 3000);
	}

	function togglePlay(): void {
		if (!videoEl) return;
		if (videoEl.paused) videoEl.play().catch(() => {});
		else videoEl.pause();
	}

	function seekBy(delta: number): void {
		if (!videoEl) return;
		videoEl.currentTime = Math.max(0, Math.min(videoEl.currentTime + delta, videoEl.duration || duration));
		resetControlsTimer();
	}

	function handleSeekClick(e: MouseEvent): void {
		if (!videoEl || duration <= 0) return;
		const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
		const fraction = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
		videoEl.currentTime = fraction * duration;
		resetControlsTimer();
	}

	function skipIntroNow(): void {
		if (videoEl && introRange) videoEl.currentTime = introRange[1];
	}

	function skipOutroNow(): void {
		if (videoEl && outroRange) videoEl.currentTime = outroRange[1];
	}

	function toggleMute(): void {
		if (!videoEl) return;
		if (muted) {
			videoEl.muted = false;
			videoEl.volume = prevVolume;
			volume = prevVolume;
			muted = false;
		} else {
			prevVolume = volume;
			videoEl.muted = true;
			muted = true;
		}
	}

	function setVolume(v: number): void {
		if (!videoEl) return;
		volume = v;
		muted = v === 0;
		videoEl.volume = v;
		videoEl.muted = muted;
	}

	async function toggleFullscreen(): Promise<void> {
		if (!containerEl) return;
		if (document.fullscreenElement) await document.exitFullscreen();
		else await containerEl.requestFullscreen();
	}

	function handleFullscreenChange(): void {
		isFullscreen = document.fullscreenElement === containerEl;
	}

	function toggleTheater(): void {
		theaterMode = !theaterMode;
		if (typeof document !== 'undefined') document.body.dataset.theater = theaterMode ? 'true' : 'false';
	}

	function handleKeydown(e: KeyboardEvent): void {
		const target = e.target;
		if (target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement) {
			return;
		}
		switch (e.key) {
			case ' ':
				e.preventDefault();
				togglePlay();
				break;
			case 'ArrowLeft':
				seekBy(e.shiftKey ? -30 : -5);
				break;
			case 'ArrowRight':
				seekBy(e.shiftKey ? 30 : 5);
				break;
			case 'ArrowUp':
				e.preventDefault();
				setVolume(Math.min(1, volume + 0.1));
				break;
			case 'ArrowDown':
				e.preventDefault();
				setVolume(Math.max(0, volume - 0.1));
				break;
			case 'm':
			case 'M':
				toggleMute();
				break;
			case 'f':
			case 'F':
				toggleFullscreen();
				break;
			case 't':
			case 'T':
				toggleTheater();
				break;
		}
	}

	function startHeartbeat(): void {
		clearInterval(heartbeatTimer);
		heartbeatTimer = setInterval(() => flushHistory(false), 10_000);
	}

	function stopHeartbeat(): void {
		clearInterval(heartbeatTimer);
		heartbeatTimer = undefined;
	}

	function flushHistory(completed: boolean): void {
		if (!videoEl) return;
		const durationSec = videoEl.duration || durationHint || 0;
		if (!durationSec || durationSec < 30) return;
		recordProgress({
			animeId,
			episodeNumber,
			progressSec: Math.floor(videoEl.currentTime),
			durationSec: Math.floor(durationSec),
			completed,
			category,
			watchedAt: new Date().toISOString(),
			title,
			coverImage
		});
	}

	function handlePlay(): void {
		playing = true;
		resetControlsTimer();
		startHeartbeat();
	}

	function handlePause(): void {
		playing = false;
		showControls = true;
		clearTimeout(hideControlsTimer);
		stopHeartbeat();
		flushHistory(false);
	}

	function handleEnded(): void {
		playing = false;
		showControls = true;
		stopHeartbeat();
		flushHistory(true);
		onEnded?.();
	}

	function handleTimeUpdate(): void {
		if (!videoEl) return;
		currentTime = videoEl.currentTime;
		duration = videoEl.duration || durationHint || 0;
		if (autoskip) {
			const target = skipTarget(currentTime, introRange, outroRange);
			if (target !== null) videoEl.currentTime = target;
		}
	}

	function handleLoadedMetadata(): void {
		if (!videoEl) return;
		duration = videoEl.duration || durationHint || 0;
		applyTrackModes();
		applyStartAndAutoplay();
	}

	function handleProgress(): void {
		if (!videoEl) return;
		const ranges = videoEl.buffered;
		bufferedEnd = ranges.length > 0 ? ranges.end(ranges.length - 1) : 0;
	}

	$effect(() => {
		const url = sourceUrl;
		const ready = hlsReady;
		const video = videoEl;
		if (video !== lastVideoEl) {
			lastVideoEl = video;
			lastAttachedUrl = '';
		}
		if (!ready || !video || !url) return;
		if (url === lastAttachedUrl) return;
		lastAttachedUrl = url;
		attachSource(url);
	});

	$effect(() => {
		if (stream) {
			hadStream = true;
			return;
		}
		controller?.destroy();
		duration = 0;
		currentTime = 0;
		playing = false;
	});

	$effect(() => {
		const raw = stream?.subtitles ?? [];
		const filtered = raw.filter((t) => !isThumbnailTrack(t));
		const key = filtered.map((t) => t.file).join('|');
		if (key === subtitleKey) return;
		subtitleKey = key;
		loadSubtitles(filtered);
	});

	onMount(() => {
		let cancelled = false;
		(async () => {
			try {
				const mod = await import('hls.js');
				if (cancelled) return;
				HlsImpl = (mod.default ?? mod) as unknown as HlsCtor;
			} catch {
				HlsImpl = null;
			}
			controller = buildController();
			hlsReady = true;
		})();
		videoEl?.textTracks.addEventListener('addtrack', applyTrackModes);
		return () => {
			cancelled = true;
		};
	});

	onDestroy(() => {
		clearTimeout(hideControlsTimer);
		clearTimeout(retryTimer);
		stopHeartbeat();
		flushHistory(false);
		controller?.destroy();
		videoEl?.textTracks.removeEventListener('addtrack', applyTrackModes);
		for (const b of subtitleBlobs) if (b) URL.revokeObjectURL(b);
		if (theaterMode && typeof document !== 'undefined') document.body.dataset.theater = 'false';
	});
</script>

<svelte:document onfullscreenchange={handleFullscreenChange} />

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	bind:this={containerEl}
	class={`select-none overflow-hidden bg-black outline-none ${
		theaterMode
			? 'fixed inset-0 z-[90] m-auto w-[calc(min(92vh,min(96vw,1600px)*9/16)*16/9)] h-[min(92vh,min(96vw,1600px)*9/16)] rounded-[12px] shadow-[0_30px_80px_rgba(0,0,0,0.55)]'
			: 'relative w-full aspect-video rounded-[var(--radius-md)]'
	} ${isFullscreen ? 'h-screen w-screen rounded-none' : ''}`}
	aria-label="Video player"
	tabindex="0"
	onmousemove={resetControlsTimer}
	onkeydown={handleKeydown}
>
	{#if !stream && !hadStream}
		<div class="flex h-full flex-col items-center justify-center gap-2 bg-[var(--color-bg-surface)]">
			<FilmStripIcon size={48} class="text-[var(--color-text-muted)]" />
			<p class="text-sm text-[var(--color-text-muted)]">Select an episode</p>
		</div>
	{:else}
		<video
			bind:this={videoEl}
			class="h-full w-full object-contain bg-black"
			ontimeupdate={handleTimeUpdate}
			onplay={handlePlay}
			onpause={handlePause}
			onwaiting={() => (buffering = true)}
			oncanplay={() => (buffering = false)}
			onended={handleEnded}
			onloadedmetadata={handleLoadedMetadata}
			onprogress={handleProgress}
		>
			{#each subtitleBlobs as blob, i (trackEpoch + ':' + i + ':' + blob)}
				{#if blob}
					<track
						kind="subtitles"
						label={subtitleTracks[i]?.label || subtitleTracks[i]?.language || ''}
						srclang={subtitleTracks[i]?.language || ''}
						src={blob}
						data-idx={i}
					/>
				{/if}
			{/each}
		</video>

		{#if !isFullscreen && (onPrev || onNext)}
			<div
				class="pointer-events-none absolute inset-0 z-[2] flex items-center justify-between px-4 opacity-0 transition-opacity duration-300"
				class:opacity-100={showControls}
			>
				{#if onPrev}
					<button
						type="button"
						class="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition hover:bg-[var(--color-accent-25)]"
						style="border: var(--border-hairline);"
						onclick={onPrev}
						aria-label="Previous episode"
					>
						<SkipBackIcon size={16} />
					</button>
				{:else}
					<span></span>
				{/if}
				{#if onNext}
					<button
						type="button"
						class="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition hover:bg-[var(--color-accent-25)]"
						style="border: var(--border-hairline);"
						onclick={onNext}
						aria-label="Next episode"
					>
						<SkipForwardIcon size={16} />
					</button>
				{:else}
					<span></span>
				{/if}
			</div>
		{/if}

		<div
			class="pointer-events-none absolute inset-0 z-[1] flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/10 to-transparent transition-opacity duration-300"
			class:opacity-100={showControls}
			class:opacity-0={!showControls}
		>
			<!-- svelte-ignore a11y_click_events_have_key_events -->
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div
				class="group/seek relative mx-4 mb-3 h-1.5 cursor-pointer rounded-full bg-white/15 transition-all hover:h-2"
				class:pointer-events-auto={showControls}
				onclick={handleSeekClick}
			>
				<div class="absolute inset-y-0 left-0 rounded-full bg-white/20" style={`width:${bufferedPct}%`}></div>
				<div class="absolute inset-y-0 left-0 rounded-full bg-[var(--color-accent)]" style={`width:${progressPct}%`}></div>
				<div
					class="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--color-accent)] opacity-0 transition-opacity group-hover/seek:opacity-100"
					style={`left:${progressPct}%`}
				></div>
			</div>

			<div class="flex items-center justify-between gap-2 px-3 pb-2.5" class:pointer-events-auto={showControls}>
				<div class="flex items-center gap-1">
					<button
						type="button"
						class="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] text-white/85 transition hover:bg-white/10 hover:text-white"
						onclick={togglePlay}
						aria-label={playing ? 'Pause' : 'Play'}
					>
						{#if playing}<PauseIcon size={16} />{:else}<PlayIcon size={16} />{/if}
					</button>
					{#if showSkipIntro}
						<button
							type="button"
							class="rounded-[var(--radius-sm)] bg-[var(--color-accent-10)] px-2.5 py-1 text-xs font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-accent-25)]"
							onclick={skipIntroNow}
						>
							Skip intro
						</button>
					{/if}
					{#if showSkipOutro}
						<button
							type="button"
							class="rounded-[var(--radius-sm)] bg-[var(--color-accent-10)] px-2.5 py-1 text-xs font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-accent-25)]"
							onclick={skipOutroNow}
						>
							Skip outro
						</button>
					{/if}
					<span class="ml-1 whitespace-nowrap font-mono text-xs text-white/70">
						{formatClock(currentTime)} / {formatClock(duration)}
					</span>
				</div>
				<div class="flex items-center gap-1">
					{#if subtitleMenuTracks.length > 0}
						<SubtitleMenu tracks={subtitleMenuTracks} selected={selectedSubtitle} onSelect={selectSubtitle} />
					{/if}
					<QualityMenu {levels} selected={selectedQuality} activeIndex={activeLevelIndex} onSelect={handleSelectQuality} />
					<div class="group/volume flex items-center">
						<button
							type="button"
							class="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] text-white/85 transition hover:bg-white/10 hover:text-white"
							onclick={toggleMute}
							aria-label={muted ? 'Unmute' : 'Mute'}
						>
							{#if muted || volume === 0}<SpeakerXIcon size={16} />{:else}<SpeakerHighIcon size={16} />{/if}
						</button>
						<input
							type="range"
							min="0"
							max="1"
							step="0.05"
							value={muted ? 0 : volume}
							oninput={(e) => setVolume(Number(e.currentTarget.value))}
							class="w-0 accent-[var(--color-accent)] opacity-0 transition-all group-hover/volume:mx-1 group-hover/volume:w-16 group-hover/volume:opacity-100"
						/>
					</div>
					<button
						type="button"
						class="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] text-white/85 transition hover:bg-white/10 hover:text-white"
						onclick={toggleTheater}
						aria-label="Theater mode"
					>
						<FilmStripIcon size={16} />
					</button>
					<button
						type="button"
						class="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] text-white/85 transition hover:bg-white/10 hover:text-white"
						onclick={toggleFullscreen}
						aria-label="Fullscreen"
					>
						{#if isFullscreen}<ArrowsInIcon size={16} />{:else}<ArrowsOutIcon size={16} />{/if}
					</button>
				</div>
			</div>
		</div>

		{#if !playing && !buffering}
			<button
				type="button"
				class="absolute inset-0 z-0 flex items-center justify-center bg-black/10 transition hover:bg-black/25"
				onclick={togglePlay}
				aria-label="Play"
			>
				<span
					class="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-accent-10)] text-[var(--color-accent)] backdrop-blur"
					style="border: var(--border-hairline);"
				>
					<PlayIcon size={32} />
				</span>
			</button>
		{/if}

		{#if buffering}
			<div class="pointer-events-none absolute inset-0 z-[3] flex items-center justify-center">
				<SpinnerGapIcon size={44} class="animate-spin text-[var(--color-accent)]" />
			</div>
		{/if}

		{#if !stream && hadStream}
			<div class="pointer-events-none absolute inset-0 z-[4] flex items-center justify-center bg-black/40">
				<SpinnerGapIcon size={44} class="animate-spin text-[var(--color-accent)]" />
			</div>
		{/if}
	{/if}
</div>

<style>
	:global(body[data-theater='true'])::after {
		content: '';
		position: fixed;
		inset: 0;
		z-index: 80;
		background: rgba(0, 0, 0, 0.78);
		backdrop-filter: blur(14px);
		pointer-events: none;
	}
	:global(body[data-theater='true']) {
		overflow: hidden;
	}
</style>
