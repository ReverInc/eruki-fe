<script lang="ts">
	import { page } from '$app/state';
	import { goto, invalidateAll } from '$app/navigation';
	import EmbedPlayer from '$lib/features/player/EmbedPlayer.svelte';
	import Toolbar from '$lib/features/watch/Toolbar.svelte';
	import EpisodeHeader from '$lib/features/watch/EpisodeHeader.svelte';
	import EpisodePanel from '$lib/features/watch/EpisodePanel.svelte';
	import EpisodesNotice from '$lib/features/watch/EpisodesNotice.svelte';
	import InfoBlock from '$lib/features/watch/InfoBlock.svelte';
	import NextEpCountdown from '$lib/features/watch/NextEpCountdown.svelte';
	import RelatedRail from '$lib/features/watch/RelatedRail.svelte';
	import RecsRail from '$lib/features/watch/RecsRail.svelte';
	import { getEmbeds, getSkipTimes } from '$lib/api/endpoints/embeds';
	import { getPref, setPref } from '$lib/features/watch/prefs';
	import { readLocalHistory } from '$lib/features/history/local-history';
	import { resumePoint } from '$lib/domain/progress';
	import { prevNext } from '$lib/domain/episodes';
	import { isVideoFormat } from '$lib/domain/status';
	import { metaDescription } from '$lib/domain/text';
	import { addToast } from '$lib/ui/toasts.svelte';
	import Seo from '$lib/ui/Seo.svelte';
	import type { EmbedServer, SkipTimes } from '$lib/api/schemas/embeds';
	import { trackEpisodes } from '$lib/features/watch/episodes-state.svelte';
	import Skeleton from '$lib/ui/Skeleton.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const animeId = $derived(data.detail.id);
	const episodesState = trackEpisodes(() => data.episodes);
	const episodes = $derived(episodesState.current.items);
	const episodeNumbers = $derived(episodes.map((e) => e.number));
	// A relation can be a manga, whose id belongs to a different id space. With
	// the backend enforcing TV-only this can now filter down to nothing at all,
	// so both rails are guarded at the wrapper: an empty wrapper is still a flex
	// item, and the column's gap would apply on both sides of it.
	const relations = $derived(data.detail.relations.filter((r) => isVideoFormat(r.format)));
	const recommendations = $derived(data.detail.recommendations.filter((r) => r.id !== animeId));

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
	const watchDescription = $derived(
		metaDescription(
			currentEpisode?.title
				? `Episode ${ep}: ${currentEpisode.title}. ${data.detail.description ?? ''}`
				: `Episode ${ep} of ${data.detail.title.romaji}. ${data.detail.description ?? ''}`
		)
	);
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

	// Server choice resets whenever the episode or category changes, because the
	// server list itself is refetched and can come back a different length.
	let serverIndex = $state(0);
	$effect(() => {
		void ep;
		void category;
		serverIndex = 0;
	});

	const startAt = $derived.by(() => {
		const entry = readLocalHistory().find((e) => e.animeId === animeId && e.episodeNumber === ep);
		return entry ? resumePoint(entry) : 0;
	});

	let servers = $state<EmbedServer[]>([]);
	let skip = $state<SkipTimes | null>(null);
	// Starts true: the first paint happens before the embeds effect runs, and a
	// flash of "No servers available" reads as a failure that has not happened yet.
	let loading = $state(true);

	// Category is a provider-list filter applied server-side, so it has to be
	// resolved into a server list before any iframe exists.
	$effect(() => {
		const id = animeId;
		const currentEp = ep;
		const cat = category;
		const resume = startAt;
		let cancelled = false;
		servers = [];
		loading = true;
		getEmbeds({ fetch: window.fetch }, { animeId: id, episode: currentEp, category: cat, t: resume })
			.then((res) => {
				if (cancelled) return;
				servers = res.servers;
			})
			.catch(() => {
				if (cancelled) return;
				servers = [];
				addToast('Could not load servers');
			})
			.finally(() => {
				if (!cancelled) loading = false;
			});
		return () => {
			cancelled = true;
		};
	});

	// An all-null skip body is a normal answer, so a failure here is silent.
	$effect(() => {
		const id = animeId;
		const currentEp = ep;
		let cancelled = false;
		skip = null;
		getSkipTimes({ fetch: window.fetch }, id, currentEp)
			.then((res) => {
				if (!cancelled) skip = res;
			})
			.catch(() => {
				if (!cancelled) skip = null;
			});
		return () => {
			cancelled = true;
		};
	});

	const watchedUpTo = $derived.by(() => {
		void ep; // refresh after navigation, once the previous episode's write has landed
		const entry = readLocalHistory().find((e) => e.animeId === animeId);
		return entry ? { episodeNumber: entry.episodeNumber, completed: entry.completed } : null;
	});

	let retrying = $state(false);
	async function retryEpisodes(): Promise<void> {
		retrying = true;
		try {
			await invalidateAll();
		} finally {
			retrying = false;
		}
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
</script>

<Seo
	title="Watch {data.detail.title.romaji}{currentEpisode || ep ? ` E${ep}` : ''}"
	description={watchDescription}
	image={data.detail.bannerImage ?? data.detail.coverImage}
	type="video.tv_show"
/>

<div
	class="mx-auto flex w-full max-w-[1760px] flex-col gap-6 px-4 py-6 lg:grid lg:grid-cols-[1fr_380px] lg:items-start lg:gap-6"
>
	<div class="max-lg:contents lg:flex lg:flex-col lg:gap-4">
		<div class="order-1">
			<EmbedPlayer
				{servers}
				selectedIndex={serverIndex}
				{skip}
				{loading}
				{animeId}
				episodeNumber={ep}
				{category}
				title={data.detail.title.romaji}
				coverImage={data.detail.coverImage}
				{startAt}
				onServerChange={handleServerChange}
				onPrev={prevEp !== null ? () => goToEpisode(prevEp) : undefined}
				onNext={nextEp !== null ? () => goToEpisode(nextEp) : undefined}
			/>
		</div>

		<div class="order-2">
			<Toolbar {prevEp} {nextEp} onNavigate={goToEpisode} />
		</div>

		{#if currentEpisode}
			<div class="order-3">
				<EpisodeHeader
					episode={currentEpisode}
					{category}
					onCategoryChange={handleCategoryChange}
					title={data.detail.title.romaji}
				/>
			</div>
		{/if}

		<div class="order-5 lg:mt-2">
			<InfoBlock info={data.detail} />
		</div>
	</div>

	<div class="max-lg:contents lg:flex lg:flex-col lg:gap-4">
		<div class="order-4">
			{#if episodesState.pending}
				<div class="flex flex-col gap-2" aria-busy="true" aria-label="Loading episodes">
					{#each Array.from({ length: 6 }) as _, i (i)}
						<Skeleton class="h-14 w-full" />
					{/each}
				</div>
			{:else if episodesState.current.failed || episodesState.current.provisional}
				<EpisodesNotice
					reason={episodesState.current.failed ? 'failed' : 'provisional'}
					{retrying}
					onRetry={retryEpisodes}
				/>
			{:else}
				<EpisodePanel {episodes} current={ep} {watchedUpTo} coverFallback={data.detail.coverImage} onselect={goToEpisode} />
			{/if}
		</div>

		<div class="order-6">
			<NextEpCountdown next={data.detail.nextAiringEpisode} />
		</div>

		{#if relations.length > 0}
			<div class="order-7">
				<RelatedRail {relations} currentId={animeId} />
			</div>
		{/if}

		{#if recommendations.length > 0}
			<div class="order-8">
				<RecsRail {recommendations} />
			</div>
		{/if}
	</div>
</div>
