<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { page } from '$app/state';
	import { goto, refreshAll } from '$app/navigation';
	import {
		ArrowRightIcon,
		ArrowsInIcon,
		ArrowsOutIcon,
		CaretDownIcon,
		CaretLeftIcon,
		CaretRightIcon,
		FilmStripIcon,
		SlidersHorizontalIcon,
		StarIcon,
		WarningIcon
	} from 'phosphor-svelte';
	import { buttonVariants } from '#lib/components/ui/button/index.ts';
	import { Segmented } from '#lib/components/ui/segmented/index.ts';
	import { Switch } from '#lib/components/ui/switch/index.ts';
	import EmbedPlayer from '#lib/features/player/EmbedPlayer.svelte';
	import EpisodesPanel from '#lib/features/watch/EpisodesPanel.svelte';
	import Art from '#lib/ui/Art.svelte';
	import Rail from '#lib/ui/Rail.svelte';
	import Seo from '#lib/ui/Seo.svelte';
	import Poster from '#lib/ui/cards/Poster.svelte';
	import { getEmbeds, getSkipTimes, reportEmbed } from '#lib/api/endpoints/embeds.ts';
	import { getPref, setPref } from '#lib/features/watch/prefs.ts';
	import { preferredServerIndex } from '#lib/features/watch/server-choice.ts';
	import { readLocalHistory } from '#lib/features/history/local-history.ts';
	import { trackEpisodes } from '#lib/features/watch/episodes-state.svelte.ts';
	import { skipLabels } from '#lib/features/player/skip.ts';
	import { resumePoint, type HistoryEntry } from '#lib/domain/progress.ts';
	import { airedDate, airedOnly, isUpcoming } from '#lib/domain/episodes.ts';
	import { formatDayTimeZone } from '#lib/domain/airing.ts';
	import { humanizeFormat, humanizeRelation, isVideoFormat } from '#lib/domain/status.ts';
	import { metaDescription } from '#lib/domain/text.ts';
	import { mainTitle } from '#lib/domain/title.ts';
	import { slugify } from '#lib/domain/slug.ts';
	import { addToast } from '#lib/ui/toasts.svelte.ts';
	import type { EmbedServer, SkipTimes } from '#lib/api/schemas/embeds.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const anime = $derived(data.detail);
	const animeId = $derived(anime.id);
	const name = $derived(mainTitle(anime.title));
	const slug = $derived(slugify(anime.title.romaji));
	const other = $derived(
		[anime.title.romaji, anime.title.native].find((t) => t && t.toLowerCase() !== name.toLowerCase()) ?? null
	);
	const tint = $derived(anime.coverColor);
	const next = $derived(anime.nextAiringEpisode);
	const relations = $derived(anime.relations.filter((r) => isVideoFormat(r.format)));
	const recs = $derived(anime.recommendations.filter((r) => r.id !== animeId));
	const synopsis = $derived((anime.description ?? '').trim().split(/\n\s*\n/)[0]?.trim() ?? '');

	const eps = trackEpisodes(() => data.episodes);
	const episodes = $derived(eps.current.items);
	const aired = $derived(airedOnly(episodes, next));

	const watchHref = (n: number) => `/watch/${animeId}/${slug}?ep=${n}`;

	// `ep` is driven entirely by the URL so that prev/next/panel navigation
	// reruns this derivation without remounting the route component.
	const epFromUrl = $derived.by(() => {
		const raw = Number(page.url.searchParams.get('ep'));
		return Number.isInteger(raw) && raw >= 1 ? raw : 1;
	});
	const ep = $derived(
		episodes.length === 0 || episodes.some((e) => e.number === epFromUrl)
			? epFromUrl
			: (aired[0] ?? episodes[0]).number
	);
	const currentEpisode = $derived(episodes.find((e) => e.number === ep) ?? null);
	const upcoming = $derived(currentEpisode !== null && isUpcoming(currentEpisode, next));
	const prevEp = $derived(aired.findLast((e) => e.number < ep)?.number ?? null);
	const nextEp = $derived(aired.find((e) => e.number > ep)?.number ?? null);

	let mounted = $state(false);
	let entry = $state<HistoryEntry | null>(null);
	onMount(() => {
		mounted = true;
	});
	// Re-read after each navigation, once the previous episode's last write has landed.
	$effect(() => {
		void ep;
		entry = readLocalHistory().find((e) => e.animeId === animeId) ?? null;
	});

	const unavailable = $derived.by(() => {
		if (serversFailed) return { title: 'Couldn’t load servers', body: 'Reload the page to try again.' };
		if (!upcoming || !currentEpisode) return null;
		const at = currentEpisode.airingAt ?? (next?.episode === ep ? next.airingAt : null);
		return {
			title: `Episode ${ep} hasn’t aired yet`,
			body:
				at && mounted
					? `It airs ${formatDayTimeZone(at)}.`
					: prevEp
						? `Episode ${prevEp} is the latest one out.`
						: 'Check back once it airs.'
		};
	});

	// Category starts from `?cat`, else the saved preference. Captured once, so a
	// later switch (which does not touch the URL) survives `?ep` changes.
	function initialCategory(): 'sub' | 'dub' {
		const fromUrl = page.url.searchParams.get('cat');
		if (fromUrl === 'sub' || fromUrl === 'dub') return fromUrl;
		return getPref('pref:category', 'sub') === 'dub' ? 'dub' : 'sub';
	}
	let category = $state<'sub' | 'dub'>(initialCategory());

	// Server choice resets whenever the episode or category changes, because the
	// server list itself is refetched and can come back a different length. Once
	// it arrives, the viewer's last pick wins if it is in the list: a server that
	// works badly on their device (e.g. one whose player can't be paused by touch)
	// shouldn't come back on every episode and every auto-next.
	let serverIndex = $state(0);
	$effect(() => {
		void ep;
		void category;
		serverIndex = 0;
	});

	const startAt = $derived.by(() => {
		const at = readLocalHistory().find((e) => e.animeId === animeId && e.episodeNumber === ep);
		return at ? resumePoint(at) : 0;
	});

	let servers = $state<EmbedServer[]>([]);
	let skip = $state<SkipTimes | null>(null);
	// Starts true: the first paint happens before the embeds effect runs, and a
	// flash of "No servers" reads as a failure that has not happened yet.
	let loading = $state(true);
	// A failed request is not an empty list, so it gets its own message.
	let serversFailed = $state(false);

	// Category is a provider-list filter applied server-side, so it has to be
	// resolved into a server list before any iframe exists.
	$effect(() => {
		const id = animeId;
		const currentEp = ep;
		const cat = category;
		const resume = startAt;
		let cancelled = false;
		servers = [];
		serversFailed = false;
		if (upcoming) {
			loading = false;
			return;
		}
		loading = true;
		getEmbeds({ fetch: window.fetch }, { animeId: id, episode: currentEp, category: cat, t: resume })
			.then((res) => {
				if (cancelled) return;
				servers = res.servers;
				serverIndex = preferredServerIndex(res.servers, getPref('pref:server', ''));
			})
			.catch(() => {
				if (cancelled) return;
				servers = [];
				serversFailed = true;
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

	const selected = $derived(servers[serverIndex] ?? servers[0] ?? null);
	const labels = $derived(skipLabels(skip));
	/**
	 * A server with no known origin can't be verified, so its progress is
	 * dropped by design rather than merely unobserved.
	 */
	const untracked = $derived(selected !== null && selected.origin === null);

	let player: EmbedPlayer | undefined = $state();
	let embedFailed = $state(false);
	let isFullscreen = $state(false);
	let theaterMode = $state(false);

	let autoNext = $state(true);
	onMount(() => {
		autoNext = getPref('pref:autonext', 'on') !== 'off';
	});
	const canAutoNext = $derived(selected !== null && selected.origin !== null && selected.capabilities.progressEvents);

	function handleEnded(): void {
		if (!autoNext || nextEp === null) return;
		addToast(`Playing episode ${nextEp}`);
		void goto(watchHref(nextEp), { reset: false });
	}

	function setCategory(value: 'sub' | 'dub'): void {
		category = value;
		setPref('pref:category', value);
	}

	function pickServer(index: number): void {
		serverIndex = index;
		const server = servers[index];
		if (server) setPref('pref:server', server.id);
	}

	let panelOpen = $state(false);
	let serverSelect: HTMLSelectElement | undefined = $state();
	async function openServers(): Promise<void> {
		panelOpen = true;
		await tick();
		serverSelect?.focus();
	}

	let reporting = $state(false);
	async function report(): Promise<void> {
		if (!selected || reporting) return;
		reporting = true;
		try {
			await reportEmbed(
				{ fetch: window.fetch },
				{ animeId, episode: ep, providerId: selected.id, category }
			);
			addToast('Report sent, thanks', 'success');
		} catch {
			addToast('Couldn’t send the report. Try again in a moment.', 'error');
		} finally {
			reporting = false;
		}
	}

	let retrying = $state(false);
	async function retry(): Promise<void> {
		retrying = true;
		try {
			await refreshAll();
		} finally {
			retrying = false;
		}
	}

	// A placeholder like "Episode 12" is no title at all.
	const epTitle = $derived.by(() => {
		const t = currentEpisode?.title?.trim();
		return t && !/^episode\s*\d+$/i.test(t) ? t : null;
	});
	const epDate = $derived(airedDate(currentEpisode?.aired));
	const description = $derived(
		metaDescription(epTitle ? `Episode ${ep}: ${epTitle}. ${anime.description ?? ''}` : `Episode ${ep} of ${name}. ${anime.description ?? ''}`)
	);
</script>

<Seo
	title="Watch {name} episode {ep}"
	{description}
	image={anime.bannerImage ?? anime.coverImage}
	type="video.tv_show"
	path="/watch/{anime.id}/{slug}"
/>

<div class="watch-stage relative isolate overflow-x-clip" style:--tint-raw={tint ?? undefined}>
	<div class="ambience opacity-70"></div>
	<div class="wrap-wide lg:pt-3">
		<div class="theater">
			<div class="player-col min-w-0">
				<div class="player-sticky">
					<EmbedPlayer
						bind:this={player}
						bind:embedFailed
						bind:isFullscreen
						bind:theaterMode
						{servers}
						selectedIndex={serverIndex}
						{loading}
						{unavailable}
						{animeId}
						episodeNumber={ep}
						{category}
						title={name}
						coverImage={anime.coverImage}
						onnext={nextEp === null ? undefined : () => goto(watchHref(nextEp), { reset: false })}
						onprevious={prevEp === null ? undefined : () => goto(watchHref(prevEp), { reset: false })}
						{startAt}
						onended={handleEnded}
					/>
				</div>

				<div class="mt-3 grid grid-cols-2 gap-2 md:flex md:flex-wrap md:items-center">
					{#if prevEp !== null}
						<a
							class={buttonVariants({ variant: 'ghost', size: 'sm' })}
							href={watchHref(prevEp)}
							data-sveltekit-reset="false"
							aria-keyshortcuts="Shift+P"
							title="Previous episode (Shift+P)"
							aria-label="Previous: episode {prevEp}"><CaretLeftIcon aria-hidden="true" />Ep {prevEp}</a
						>
					{:else}<span class="md:hidden"></span>{/if}
					{#if nextEp !== null}
						<a
							class={buttonVariants({ variant: 'ghost', size: 'sm' })}
							href={watchHref(nextEp)}
							data-sveltekit-reset="false"
							aria-keyshortcuts="Shift+N"
							title="Next episode (Shift+N)"
							aria-label="Next: episode {nextEp}">Ep {nextEp}<CaretRightIcon aria-hidden="true" /></a
						>
					{/if}
					<div class="col-span-2 flex items-center gap-2 md:ml-auto">
						<Segmented
							label="Audio"
							value={category}
							options={[
								{ value: 'sub', label: 'Sub' },
								{ value: 'dub', label: 'Dub' }
							]}
							onchange={setCategory}
							class="flex-1 md:flex-none [&>button]:flex-1"
						/>
						<button
							type="button"
							class={buttonVariants({ variant: 'ghost', size: 'sm' })}
							aria-expanded={panelOpen}
							aria-controls="playback"
							onclick={() => (panelOpen = !panelOpen)}
							><SlidersHorizontalIcon aria-hidden="true" />Playback</button
						>
						<button
							type="button"
							class="icon-btn hidden lg:inline-grid"
							aria-label="Theater mode"
							aria-pressed={theaterMode}
							aria-keyshortcuts="T"
							title="Theater mode (T)"
							onclick={(e) => player?.toggleTheater(e.currentTarget)}><FilmStripIcon aria-hidden="true" /></button
						>
						<button
							type="button"
							class="icon-btn hidden sm:inline-grid"
							aria-label={isFullscreen ? 'Exit full screen' : 'Full screen'}
							aria-keyshortcuts="F"
							title={isFullscreen ? 'Exit full screen (F)' : 'Full screen (F)'}
							onclick={() => player?.toggleFullscreen()}
							>{#if isFullscreen}<ArrowsInIcon aria-hidden="true" />{:else}<ArrowsOutIcon
									aria-hidden="true"
								/>{/if}</button
						>
					</div>
				</div>

				<div
					id="playback"
					class="mt-2 flex flex-wrap items-center gap-x-group gap-y-inset rounded-lg bg-surface-1 p-group ring ring-line sm:gap-x-block sm:p-block"
					hidden={!panelOpen}
				>
					<label class="flex min-h-11 items-center gap-3 text-small font-medium text-ink-2">
						<Switch
							checked={autoNext}
							onCheckedChange={(v) => {
								autoNext = v;
								setPref('pref:autonext', v ? 'on' : 'off');
							}}
							aria-describedby={autoNext && selected && !canAutoNext ? 'autonext-note' : undefined}
						/>
						Auto-next
					</label>
					{#if servers.length}
						<label class="flex items-center gap-3 text-small text-ink-2 sm:ml-auto">
							Server
							<span class="relative">
								<select
									bind:this={serverSelect}
									class="select"
									value={serverIndex}
									onchange={(e) => pickServer(Number(e.currentTarget.value))}
								>
									{#each servers as s, i (s.id)}
										<option value={i}>{s.label ?? `Server ${i + 1}`}{s.origin === null ? ' (progress not saved)' : ''}</option>
									{/each}
								</select>
								<CaretDownIcon
									class="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink-3"
									aria-hidden="true"
								/>
							</span>
						</label>
						<button
							type="button"
							class="inline-flex min-h-11 items-center gap-item text-small font-semibold text-ink-2 hover:text-ink disabled:opacity-40"
							disabled={reporting}
							onclick={report}><WarningIcon aria-hidden="true" />Report this server</button
						>
					{/if}
					{#if autoNext && selected && !canAutoNext}
						<p id="autonext-note" class="basis-full text-label text-ink-3">
							This server doesn’t say when an episode ends, so auto-next can’t follow it.
						</p>
					{/if}
					{#if labels.length}
						<p class="dot-sep num basis-full text-label text-ink-3">
							{#each labels as row (row.label)}<span><span class="font-semibold text-ink-2">{row.label}</span> {row.range}</span>{/each}
						</p>
					{/if}
				</div>

				<div class="mt-2 grid gap-1 text-label text-ink-3">
					{#if embedFailed}
						<p class="text-ink-2" role="status">This server reported a playback error. Try another server, or report it.</p>
					{/if}
					{#if untracked}
						<p>This server doesn’t report progress, so your place in the episode isn’t saved.</p>
					{:else if selected && !selected.capabilities.resume && startAt > 0}
						<p>This server always starts from the beginning.</p>
					{/if}
					{#if servers.length > 1 && !panelOpen}
						<p>
							Not playing, or can’t pause? <button
								type="button"
								class="min-h-11 font-semibold text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-ink"
								onclick={openServers}>Try another server</button
							>
						</p>
					{/if}
				</div>
			</div>

			<aside class="ep-col min-h-0" aria-label="Episodes">
				<EpisodesPanel
					{episodes}
					total={anime.episodes}
					{next}
					current={ep}
					{entry}
					{watchHref}
					pending={eps.pending}
					failed={eps.current.failed}
					provisional={eps.current.provisional}
					{retrying}
					onretry={retry}
				/>
			</aside>
		</div>

		<div class="below mx-auto grid grid-cols-1 gap-section pt-12 pb-page md:pt-16">
			<section
				class="grid max-w-detail grid-cols-[88px_minmax(0,1fr)] gap-x-5 gap-y-5 md:grid-cols-[140px_minmax(0,1fr)] md:grid-rows-[auto_1fr] md:gap-x-8"
				aria-labelledby="title"
			>
				<a href="/info/{animeId}/{slug}" class="card self-start md:row-span-2" tabindex="-1" aria-hidden="true">
					<Art src={anime.covers?.extraLarge ?? anime.coverImage} title={name} {tint} class="art aspect-poster w-full" />
				</a>
				<div class="min-w-0">
					<p class="eyebrow dot-sep clamp-2 mb-item">
						<span>Episode {ep}{epTitle ? `: ${epTitle}` : ''}</span>
						{#if epDate}<span class="num">Aired {epDate}</span>{/if}
					</p>
					<h1 id="title" class="font-display text-title text-balance">
						<a href="/info/{animeId}/{slug}" class="decoration-accent decoration-2 underline-offset-4 hover:underline"
							>{name}</a
						>
					</h1>
					{#if other}<p class="mt-2 text-small text-ink-2" lang={other === anime.title.native ? 'ja' : undefined}>
							{other}
						</p>{/if}
					<p class="dot-sep num mt-3 text-small text-ink-2">
						{#if anime.meanScore}<span class="font-semibold text-ink"
								><StarIcon weight="fill" class="inline align-[-2px] text-ink" aria-hidden="true" />
								<span class="sr-only">Score</span> {anime.meanScore}</span
							>{/if}
						{#if anime.studios[0]}<span>{anime.studios[0]}</span>{/if}
						{#if humanizeFormat(anime.format)}<span>{humanizeFormat(anime.format)}</span>{/if}
						{#if anime.episodes}<span>{anime.episodes} episodes</span>{/if}
					</p>
				</div>
				<div class="col-span-2 md:col-span-1 md:col-start-2">
					{#if synopsis}<p class="clamp-3 max-w-prose text-body text-ink-2">{synopsis}</p>{/if}
					<a
						href="/info/{animeId}/{slug}"
						class="mt-3 inline-flex min-h-11 items-center gap-item text-small font-semibold text-ink-2 hover:text-ink"
						>Title details<ArrowRightIcon aria-hidden="true" /></a
					>
				</div>
			</section>

			{#if relations.length}
				<Rail id="related" title="Related" kind="posters">
					{#each relations as r (r.id)}
						<li>
							<Poster href="/info/{r.id}/{slugify(r.title)}" title={r.title} src={r.coverImage}>
								{#snippet meta()}
									<span>{humanizeRelation(r.relationType) || 'Related'}</span>
									{#if humanizeFormat(r.format)}<span>{humanizeFormat(r.format)}</span>{/if}
								{/snippet}
							</Poster>
						</li>
					{/each}
				</Rail>
			{/if}

			{#if recs.length}
				<Rail id="recs" title="If you like this" kind="posters">
					{#each recs as r (r.id)}
						<li>
							<Poster href="/info/{r.id}/{slugify(r.title)}" title={r.title} src={r.coverImage}>
								{#snippet meta()}
									{#if r.meanScore}<span
											><StarIcon weight="fill" class="inline align-[-2px] text-ink" aria-label="Score" />
											{r.meanScore}</span
										>{/if}
								{/snippet}
							</Poster>
						</li>
					{/each}
				</Rail>
			{/if}
		</div>
	</div>
</div>
