<script lang="ts">
	import { onDestroy } from 'svelte';
	import { ArrowsInIcon, ArrowsOutIcon, FilmStripIcon, SkipBackIcon, SkipForwardIcon, WarningIcon, XIcon } from 'phosphor-svelte';
	import { isTrustedOrigin, parsePlayerMessage } from './messages';
	import { ProgressWriter } from './progress-writer';
	import { skipLabels } from './skip';
	import { recordProgress } from '#lib/features/history/history-service.ts';
	import { addToast } from '#lib/ui/toasts.svelte.ts';
	import { reportEmbed } from '#lib/api/endpoints/embeds.ts';
	import type { EmbedServer, SkipTimes } from '#lib/api/schemas/embeds.ts';

	/**
	 * The video element lives inside the provider's iframe, on their origin. We
	 * have no DOM access to it: no play/pause, no seek, no volume, no quality,
	 * no subtitle control. This component's whole job is to mount the right
	 * iframe, listen for whatever the provider chooses to post back, and be
	 * honest about which of those things are not happening.
	 */
	let {
		servers,
		selectedIndex,
		skip = null,
		loading = false,
		animeId,
		episodeNumber,
		category,
		title,
		coverImage,
		startAt = 0,
		onServerChange,
		onPrev,
		onNext
	}: {
		servers: EmbedServer[];
		selectedIndex: number;
		skip?: SkipTimes | null;
		loading?: boolean;
		animeId: number;
		episodeNumber: number;
		category: 'sub' | 'dub';
		title: string;
		coverImage: string | null;
		startAt?: number;
		onServerChange: (index: number) => void;
		onPrev?: () => void;
		onNext?: () => void;
	} = $props();

	let containerEl: HTMLDivElement | undefined = $state();
	let isFullscreen = $state(false);
	let theaterMode = $state(false);
	let reporting = $state(false);
	let embedFailed = $state(false);

	const selected = $derived(servers[selectedIndex] ?? servers[0] ?? null);
	const labels = $derived(skipLabels(skip));
	/**
	 * Only vidnest is flagged here. Its `origin: null` is structural - we cannot
	 * verify a message from an unknown origin, so progress from it is dropped by
	 * design rather than merely unobserved.
	 */
	const untracked = $derived(selected !== null && selected.origin === null);

	const writer = new ProgressWriter({
		write: ({ currentTime, duration, completed }) => {
			recordProgress(
				{
					animeId,
					episodeNumber,
					progressSec: Math.floor(currentTime),
					durationSec: duration === null ? null : Math.floor(duration),
					completed,
					category,
					watchedAt: new Date().toISOString(),
					title,
					coverImage
				},
				selected?.id ?? null
			);
		}
	});

	// A new episode, category or server must never inherit the previous
	// position, and the outgoing one gets a final write on the way out.
	let lastKey = '';
	$effect(() => {
		const key = `${animeId}:${episodeNumber}:${category}:${selected?.id ?? ''}`;
		if (key === lastKey) return;
		if (lastKey !== '') writer.flush();
		lastKey = key;
		writer.reset();
		embedFailed = false;
	});

	function handleMessage(event: MessageEvent): void {
		if (!isTrustedOrigin(event.origin, selected)) return;
		const parsed = parsePlayerMessage(event.data);
		if (!parsed) return;
		if (parsed.kind === 'error') {
			embedFailed = true;
			return;
		}
		writer.record(parsed);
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

	// Only the shortcuts that act on our own container survive the embed model.
	function handleKeydown(e: KeyboardEvent): void {
		const target = e.target;
		if (
			target instanceof HTMLInputElement ||
			target instanceof HTMLSelectElement ||
			target instanceof HTMLTextAreaElement
		) {
			return;
		}
		if (e.key === 'f' || e.key === 'F') toggleFullscreen();
		else if (e.key === 't' || e.key === 'T') toggleTheater();
		else if (e.key === 'Escape' && theaterMode) toggleTheater();
	}

	function handleWindowKeydown(e: KeyboardEvent): void {
		// The container only receives keys while focused, and entering theater
		// mode does not move focus there.
		if (e.key === 'Escape' && theaterMode) toggleTheater();
	}

	async function handleReport(): Promise<void> {
		if (!selected || reporting) return;
		reporting = true;
		try {
			await reportEmbed(
				{ fetch: window.fetch },
				{ animeId, episode: episodeNumber, providerId: selected.id, category }
			);
			addToast('Report sent, thanks', 'success');
		} catch {
			addToast('Could not send the report', 'error');
		} finally {
			reporting = false;
		}
	}

	onDestroy(() => {
		writer.flush();
		if (theaterMode && typeof document !== 'undefined') document.body.dataset.theater = 'false';
	});
</script>

<svelte:window onmessage={handleMessage} onkeydown={handleWindowKeydown} />
<svelte:document onfullscreenchange={handleFullscreenChange} />

<div class="flex flex-col gap-2">
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -- the container is focusable so f/t reach it; the video itself is inside a cross-origin iframe and exposes no controls to us -->
	<div
		bind:this={containerEl}
		class={`select-none overflow-hidden bg-black outline-none ${
			theaterMode
				? 'fixed inset-0 z-[90] m-auto w-[calc(min(92vh,min(96vw,1600px)*9/16)*16/9)] h-[min(92vh,min(96vw,1600px)*9/16)] rounded-[12px] shadow-[0_30px_80px_rgba(0,0,0,0.55)]'
				: 'relative w-full aspect-video rounded-[var(--radius-md)]'
		} ${isFullscreen ? 'h-screen w-screen rounded-none' : ''}`}
		style="border: var(--border-hairline);"
		role="region"
		aria-label="Video player"
		tabindex="0"
		onkeydown={handleKeydown}
	>
		{#if loading}
			<div class="flex h-full w-full items-center justify-center text-sm text-[var(--color-text-muted)]">
				Loading servers&hellip;
			</div>
		{:else if servers.length === 0}
			<div class="flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center">
				<p class="text-sm font-semibold text-[var(--color-text-primary)]">
					{category === 'dub' ? 'Dub not available for this episode' : 'No servers available'}
				</p>
				<p class="text-xs text-[var(--color-text-muted)]">
					{category === 'dub'
						? 'Switch back to sub to keep watching.'
						: 'Every provider declined this episode. Try again later.'}
				</p>
			</div>
		{:else if selected}
			{#key selected.url}
				<!--
					sandbox is deliberately narrow. `allow-scripts` is required for any
					player to run; `allow-same-origin` keeps the frame on the PROVIDER's
					origin so their cookies and storage still work - it does not grant
					access to ours, because the frame is cross-origin to begin with.

					Everything else is withheld on purpose:
					  no allow-popups          -> window.open and target=_blank are inert,
					                              which is what stopped vidnest opening ads
					  no allow-top-navigation  -> the provider cannot navigate our page
					  no allow-modals          -> no alert/confirm from a third party
					  no allow-downloads       -> no drive-by downloads
					A provider losing a convenience that depends on one of these is an
					accepted trade; a provider redirecting the viewer is not.

					The one exception is a server whose `capabilities.sandbox` is false.
					megaplay blocks any sandboxed frame: a sandboxed frame cannot assign
					`document.domain` whatever its flags, and megaplay treats that throw as
					a sandbox and shows "Opss! Sandboxed our player is not allowed". That
					server is mounted without a sandbox attribute.

					referrerpolicy is NOT a hardening knob here - do not set it back to
					"no-referrer". megaplay requires a Referer to resolve sources: with
					"no-referrer" it never issues /stream/getSources at all and renders its
					"we can't find the file you are looking for" page, which reads as a
					dead provider rather than as a header we withheld. Verified on the
					deployed site by flipping only this attribute.

					"strict-origin-when-cross-origin" sends the ORIGIN only
					(https://eruki.walver.dev) to a cross-origin provider, never the
					/watch/<id>/<ep> path, so what the viewer is watching still does not
					leak. It is stated explicitly rather than left to the browser default
					so the choice is visible at the call site.
				-->
				<iframe
					src={selected.url}
					title={`${title} episode ${episodeNumber}`}
					class="h-full w-full border-0"
					sandbox={selected.capabilities.sandbox ? 'allow-scripts allow-same-origin' : undefined}
					allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
					referrerpolicy="strict-origin-when-cross-origin"
				></iframe>
			{/key}

			{#if theaterMode}
				<button
					type="button"
					class="absolute right-2 top-2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-[var(--color-text-primary)] transition hover:bg-black/80"
					aria-label="Exit theater mode"
					onclick={toggleTheater}
				>
					<XIcon size={16} />
				</button>
			{/if}

			{#if onPrev}
				<button
					type="button"
					class="absolute left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-[var(--color-text-primary)] opacity-0 transition hover:bg-black/70 focus-visible:opacity-100 group-hover:opacity-100"
					aria-label="Previous episode"
					onclick={onPrev}
				>
					<SkipBackIcon size={16} weight="fill" />
				</button>
			{/if}
			{#if onNext}
				<button
					type="button"
					class="absolute right-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-[var(--color-text-primary)] opacity-0 transition hover:bg-black/70 focus-visible:opacity-100 group-hover:opacity-100"
					aria-label="Next episode"
					onclick={onNext}
				>
					<SkipForwardIcon size={16} weight="fill" />
				</button>
			{/if}
		{/if}
	</div>

	{#if servers.length > 0}
		<!-- The player is another origin: when a provider serves an error page
		     instead of the episode, nothing here can detect it. Saying so beside
		     the picker is the only honest help we can offer, and it points at the
		     control that actually fixes it. -->
		{#if servers.length > 1}
			<p class="text-xs text-[var(--color-text-muted)]">
				Video not loading? Switch to another server below.
			</p>
		{/if}
		<div class="flex flex-wrap items-center gap-2">
			<span class="text-xs text-[var(--color-text-muted)]">Servers</span>
			{#each servers as server, i (server.id)}
				<button
					type="button"
					class={`flex items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-semibold transition ${
						i === selectedIndex
							? 'bg-[var(--color-accent-10)] text-[var(--color-accent)]'
							: 'bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-highest)]'
					}`}
					aria-pressed={i === selectedIndex}
					onclick={() => onServerChange(i)}
				>
					{server.label ?? `Server ${i + 1}`}
					{#if server.origin === null}
						<span
							class="rounded-[var(--radius-sm)] bg-[var(--color-bg-highest)] px-1 py-0.5 text-xs font-normal text-[var(--color-text-muted)]"
						>
							no progress
						</span>
					{/if}
				</button>
			{/each}

			<div class="ml-auto flex items-center gap-1.5">
				<button
					type="button"
					class="flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2.5 py-1 text-xs text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-highest)] disabled:opacity-50"
					disabled={reporting}
					onclick={handleReport}
				>
					<WarningIcon size={14} />
					Report
				</button>
				<button
					type="button"
					class="flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-highest)]"
					aria-label="Theater mode"
					onclick={toggleTheater}
				>
					<FilmStripIcon size={14} />
				</button>
				<button
					type="button"
					class="flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-highest)]"
					aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
					onclick={toggleFullscreen}
				>
					{#if isFullscreen}
						<ArrowsInIcon size={14} />
					{:else}
						<ArrowsOutIcon size={14} />
					{/if}
				</button>
			</div>
		</div>
	{/if}

	{#if embedFailed}
		<p class="text-xs text-[var(--color-status-dropped)]">
			This server reported a playback error. Try another server, or report it.
		</p>
	{/if}

	{#if untracked}
		<p class="text-xs text-[var(--color-text-muted)]">
			Playback only on this server &mdash; it posts no verifiable progress, so your position is not saved.
		</p>
	{:else if selected && !selected.capabilities.resume && startAt > 0}
		<p class="text-xs text-[var(--color-text-muted)]">
			This server always starts from the beginning &mdash; it does not support resuming.
		</p>
	{/if}

	{#if labels.length > 0}
		<div class="flex flex-wrap items-center gap-3 text-xs text-[var(--color-text-muted)]">
			{#each labels as row (row.label)}
				<span><span class="font-semibold">{row.label}</span> {row.range}</span>
			{/each}
		</div>
	{/if}
</div>
