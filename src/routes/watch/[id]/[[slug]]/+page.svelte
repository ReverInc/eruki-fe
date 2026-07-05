<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import VideoPlayer from '$lib/features/player/VideoPlayer.svelte';
	import Toolbar from '$lib/features/watch/Toolbar.svelte';
	import EpisodeHeader from '$lib/features/watch/EpisodeHeader.svelte';
	import EpisodePanel from '$lib/features/watch/EpisodePanel.svelte';
	import InfoBlock from '$lib/features/watch/InfoBlock.svelte';
	import NextEpCountdown from '$lib/features/watch/NextEpCountdown.svelte';
	import RelatedRail from '$lib/features/watch/RelatedRail.svelte';
	import RecsRail from '$lib/features/watch/RecsRail.svelte';
	import { getStream } from '$lib/api/endpoints/stream';
	import { getPref, setPref } from '$lib/features/watch/prefs';
	import { readLocalHistory } from '$lib/features/history/local-history';
	import { resumePoint } from '$lib/domain/progress';
	import { prevNext } from '$lib/domain/episodes';
	import { addToast } from '$lib/ui/toasts.svelte';
	import type { StreamResponse } from '$lib/api/schemas/stream';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const animeId = $derived(data.info.anime.id);
	const episodes = $derived(data.info.episodes);
	const episodeNumbers = $derived(episodes.map((e) => e.number));

	// `ep` is driven entirely by the URL so that prev/next/panel navigation via
	// `goto` reruns this derivation without remounting the route component.
	const epFromUrl = $derived.by(() => {
		const raw = Number(page.url.searchParams.get('ep'));
		return Number.isInteger(raw) && raw >= 1 ? raw : 1;
	});
	const ep = $derived(
		episodeNumbers.length === 0 || episodeNumbers.includes(epFromUrl) ? epFromUrl : episodeNumbers[0]
	);

	const currentEpisode = $derived(episodes.find((e) => e.number === ep) ?? null);
	const { prev: prevEp, next: nextEp } = $derived(prevNext(episodes, ep));

	// Category starts from `?cat`, else the persisted pref; captured once so a
	// later in-page category switch (which does not touch the URL) is not
	// clobbered by this derivation re-running on unrelated URL changes (e.g. `?ep`).
	function initialCategory(): 'sub' | 'dub' {
		const fromUrl = page.url.searchParams.get('cat');
		if (fromUrl === 'sub' || fromUrl === 'dub') return fromUrl;
		return getPref('pref:category', 'sub') === 'dub' ? 'dub' : 'sub';
	}
	let category = $state<'sub' | 'dub'>(initialCategory());

	// Server choice resets whenever the episode or category changes.
	let serverIndex = $state(0);
	$effect(() => {
		void ep;
		void category;
		serverIndex = 0;
	});

	let stream = $state<StreamResponse | null>(null);
	let loading = $state(false);

	$effect(() => {
		const id = animeId;
		const currentEp = ep;
		const cat = category;
		let cancelled = false;
		// Clear immediately (not just on failure) so the player never pairs a
		// stale stream's source URL with the already-updated episode number
		// while the new one is in flight.
		stream = null;
		loading = true;
		getStream({ fetch: window.fetch }, id, currentEp, cat)
			.then((res) => {
				if (cancelled) return;
				stream = res;
			})
			.catch(() => {
				if (cancelled) return;
				stream = null;
				addToast('Stream unavailable');
			})
			.finally(() => {
				if (!cancelled) loading = false;
			});
		return () => {
			cancelled = true;
		};
	});

	const startAt = $derived.by(() => {
		const entry = readLocalHistory().find((e) => e.animeId === animeId && e.episodeNumber === ep);
		return entry ? resumePoint(entry) : 0;
	});

	const watchedUpTo = $derived.by(() => {
		void ep; // refresh after navigation, once the previous episode's heartbeat has landed
		const entry = readLocalHistory().find((e) => e.animeId === animeId);
		return entry ? { episodeNumber: entry.episodeNumber, completed: entry.completed } : null;
	});

	let autoplayOn = $state(true);
	let autoskipOn = $state(false);
	let autonextOn = $state(false);

	function handleToolbarToggle(key: 'autoplay' | 'autoskip' | 'autonext', on: boolean): void {
		if (key === 'autoplay') autoplayOn = on;
		else if (key === 'autoskip') autoskipOn = on;
		else autonextOn = on;
	}

	function handleCategoryChange(next: 'sub' | 'dub'): void {
		category = next;
		setPref('pref:category', next);
	}

	function handleServerChange(index: number): void {
		serverIndex = index;
	}

	function goToEpisode(n: number): void {
		const url = new URL(page.url);
		url.searchParams.set('ep', String(n));
		goto(`${url.pathname}?${url.searchParams.toString()}`, {
			replaceState: false,
			noScroll: true,
			keepFocus: true
		});
	}

	function handleEnded(): void {
		if (!autonextOn) return;
		if (nextEp !== null) goToEpisode(nextEp);
	}

	function handleTheaterToggle(): void {
		// VideoPlayer owns theater state internally and exposes no imperative API;
		// its container already toggles on a "t" keydown, so replay that instead
		// of duplicating the dimming/resizing logic here.
		const el = document.querySelector('[aria-label="Video player"]');
		el?.dispatchEvent(new KeyboardEvent('keydown', { key: 't', bubbles: true }));
	}
</script>

<svelte:head>
	<title>Watch {data.info.anime.title.romaji} · Eruki</title>
</svelte:head>

<div
	class="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-[1fr_380px] lg:items-start"
>
	<div class="order-1 lg:col-start-1 lg:row-start-1">
		<VideoPlayer
			{stream}
			{animeId}
			episodeNumber={ep}
			{category}
			title={data.info.anime.title.romaji}
			coverImage={data.info.anime.coverImage}
			durationHint={data.info.anime.durationMin ? data.info.anime.durationMin * 60 : null}
			{startAt}
			{serverIndex}
			autoplay={autoplayOn}
			autoskip={autoskipOn}
			autonext={autonextOn}
			onEnded={handleEnded}
			onPrev={prevEp !== null ? () => goToEpisode(prevEp) : undefined}
			onNext={nextEp !== null ? () => goToEpisode(nextEp) : undefined}
		/>
	</div>

	<div class="order-2 lg:col-start-1 lg:row-start-2">
		<Toolbar
			{prevEp}
			{nextEp}
			onNavigate={goToEpisode}
			onToggle={handleToolbarToggle}
			onTheater={handleTheaterToggle}
		/>
	</div>

	{#if currentEpisode}
		<div class="order-3 lg:col-start-1 lg:row-start-3">
			<EpisodeHeader
				episode={currentEpisode}
				{category}
				{serverIndex}
				serverCount={stream?.sources.length ?? 0}
				onCategoryChange={handleCategoryChange}
				onServerChange={handleServerChange}
				title={data.info.anime.title.romaji}
			/>
		</div>
	{/if}

	<div class="order-4 lg:col-start-2 lg:row-start-1">
		<EpisodePanel {episodes} current={ep} {watchedUpTo} coverFallback={data.info.anime.coverImage} onselect={goToEpisode} />
	</div>

	<div class="order-5 lg:col-start-1 lg:row-start-4">
		<InfoBlock info={data.info.anime} />
	</div>

	<div class="order-6 lg:col-start-2 lg:row-start-2">
		<NextEpCountdown next={data.info.anime.nextAiringEpisode ?? null} />
	</div>

	<div class="order-7 lg:col-start-2 lg:row-start-3">
		<RelatedRail seasons={data.info.seasons} currentId={animeId} />
	</div>

	<div class="order-8 lg:col-start-2 lg:row-start-4">
		<RecsRail excludeId={animeId} />
	</div>
</div>
