<script lang="ts">
	import { tick } from 'svelte';
	import { ArrowClockwiseIcon, HashIcon } from 'phosphor-svelte';
	import EpisodeRow from '#lib/ui/EpisodeRow.svelte';
	import { Segmented } from '#lib/components/ui/segmented/index.ts';
	import { autoView, episodeRanges, isUpcoming, rangeForEpisode, type EpView } from '#lib/domain/episodes.ts';
	import { formatDay, formatDayTimeZone } from '#lib/domain/airing.ts';
	import { nextUp, timeLeft, watchedShare, type HistoryEntry } from '#lib/domain/progress.ts';
	import { formatCount } from '#lib/domain/text.ts';
	import { getPref, setPref } from '#lib/features/watch/prefs.ts';
	import { spoilers } from '#lib/features/watch/spoilers.svelte.ts';
	import type { Episode } from '#lib/api/schemas/anime.ts';

	/**
	 * The title page's episode list. Upcoming episodes are rows that aren't
	 * links. Over 24 episodes a jump box and a list/grid switch appear; past 50
	 * the grid of numbers is the default. Over 100 the list is paged in hundreds,
	 * opening on the range with the viewer's next episode.
	 */
	let {
		episodes,
		total,
		next,
		watchHref,
		entry,
		pending,
		failed,
		provisional,
		retrying,
		onretry
	}: {
		episodes: Episode[];
		/** The planned episode count, when AniList knows it. */
		total: number | null;
		next: { episode: number; airingAt: number } | null;
		watchHref: (n: number) => string;
		/** This browser's history for the title, if any. */
		entry: HistoryEntry | null;
		pending: boolean;
		failed: boolean;
		provisional: boolean;
		retrying: boolean;
		onretry: () => void;
	} = $props();

	let mounted = $state(false);
	// The viewer's own pick of list or grid, kept in this browser.
	let picked = $state<EpView | null>(null);
	$effect(() => {
		mounted = true;
		const saved = getPref('pref:epview', '');
		if (saved === 'rows' || saved === 'grid') picked = saved;
	});

	const aired = $derived(episodes.filter((e) => !isUpcoming(e, next)).length);
	const stills = $derived(episodes.some((e) => e.image));
	const pad = $derived(Math.max(2, String(episodes.at(-1)?.number ?? 0).length));
	const ranges = $derived(episodeRanges(episodes.length));
	const current = $derived(entry && !entry.completed ? entry.episodeNumber : null);
	const watchedUpTo = $derived(entry ? (entry.completed ? entry.episodeNumber : entry.episodeNumber - 1) : 0);
	const up = $derived(nextUp(entry));
	const switchable = $derived(episodes.length > 24);
	const view = $derived<EpView>(switchable ? (picked ?? autoView(episodes)) : 'rows');
	// Before the list arrives, guess its view from the planned count.
	const loadingView = $derived<EpView>(picked ?? ((total ?? 0) > 50 ? 'grid' : 'rows'));

	function pick(v: EpView): void {
		picked = v;
		setPref('pref:epview', v);
	}

	// Open on the range that holds the viewer's next episode, else the first.
	let rangeIndex = $state<number | null>(null);
	const activeIndex = $derived.by(() => {
		if (rangeIndex !== null) return rangeIndex;
		const at = up ? rangeForEpisode(ranges, up) : null;
		return at ? ranges.indexOf(at) : 0;
	});
	const visible = $derived.by(() => {
		const r = ranges[activeIndex];
		return ranges.length > 1 && r ? episodes.filter((e) => e.number >= r.start && e.number <= r.end) : episodes;
	});
	// Keep the active range in sight: on phones the row scrolls and it sits past the edge.
	let rangeRow = $state<HTMLElement>();
	$effect(() => {
		const chip = rangeRow?.children[activeIndex];
		if (!rangeRow || !(chip instanceof HTMLElement)) return;
		const row = rangeRow.getBoundingClientRect();
		const box = chip.getBoundingClientRect();
		rangeRow.scrollLeft += box.left - row.left - (row.width - box.width) / 2;
	});
	const hasFiller = $derived(view === 'grid' && visible.some((e) => e.filler === true || e.recap === true));

	const summary = $derived.by(() => {
		const parts: string[] = [];
		if (episodes.length) parts.push(total ? `${formatCount(aired)} of ${formatCount(total)} aired` : `${formatCount(aired)} aired`);
		if (next && mounted) parts.push(`Ep ${next.episode} airs ${formatDayTimeZone(next.airingAt)}`);
		return parts.join(' · ');
	});

	function stateOf(e: Episode): 'watched' | 'current' | 'upcoming' | null {
		if (isUpcoming(e, next)) return 'upcoming';
		if (e.number === current) return 'current';
		if (e.number <= watchedUpTo) return 'watched';
		return null;
	}

	/** Past the next episode, with history and Hide spoilers on. */
	function spoils(e: Episode): boolean {
		return spoilers.hide && up !== null && e.number > up;
	}

	function cellLabel(e: Episode, s: ReturnType<typeof stateOf>): string {
		const title = e.title?.trim() && !spoils(e) ? `: ${e.title.trim()}` : '';
		const tag = e.filler === true ? ', filler' : e.recap === true ? ', recap' : '';
		const note = s === 'watched' ? ', watched' : s === 'upcoming' ? ', not aired yet' : '';
		return `Episode ${e.number}${title}${tag}${note}`;
	}

	function airsFor(e: Episode): string | null {
		if (!mounted) return null;
		const at = e.airingAt ?? (next && e.number === next.episode ? next.airingAt : null);
		return at ? formatDay(at) : null;
	}

	let jump = $state('');
	let jumpError = $state('');
	async function go(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		const n = Number(jump);
		const target = episodes.find((e) => e.number === n);
		if (!target) {
			const numbers = episodes.map((e) => e.number);
			jumpError = `Enter an episode from ${Math.min(...numbers)} to ${Math.max(...numbers)}.`;
			return;
		}
		jumpError = '';
		const r = rangeForEpisode(ranges, n);
		if (r) rangeIndex = ranges.indexOf(r);
		await tick();
		const row = document.getElementById(`ep-${n}`);
		row?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
		row?.focus({ preventScroll: true });
	}
</script>

<section aria-labelledby="episodes">
	<div class="section-head flex-wrap">
		<div class="flex min-w-0 flex-wrap items-end gap-x-4 gap-y-1">
			<h2 id="episodes" class="font-display text-title">Episodes</h2>
			{#if summary}<p class="num pb-1 text-label text-ink-3">{summary}</p>{/if}
		</div>
		{#if switchable}
			<div class="ml-auto flex flex-wrap items-center gap-item">
				<Segmented
					label="Episode layout"
					value={view}
					options={[
						{ value: 'rows', label: 'List' },
						{ value: 'grid', label: 'Grid' }
					]}
					onchange={pick}
				/>
				<form onsubmit={go} novalidate>
					<label class="relative block">
						<span class="sr-only">Go to episode</span>
						<HashIcon class="absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-3" aria-hidden="true" />
						<input
							bind:value={jump}
							inputmode="numeric"
							enterkeyhint="go"
							placeholder="Episode"
							aria-describedby={jumpError ? 'jump-error' : undefined}
							aria-invalid={jumpError ? 'true' : undefined}
							class="h-11 w-36 rounded-md bg-surface-1 pr-4 pl-9 text-small pointer-coarse:text-body inset-ring inset-ring-line placeholder:text-ink-3 focus:ring-2 focus:ring-accent focus:ring-inset focus:outline-none"
						/>
					</label>
				</form>
			</div>
		{/if}
	</div>
	{#if jumpError}<p id="jump-error" role="alert" class="-mt-2 mb-3 text-small text-ink-2">{jumpError}</p>{/if}

	{#if failed || provisional}
		<div class="mb-4 flex flex-col items-start gap-3 rounded-md bg-surface-1 p-4 inset-ring inset-ring-line sm:flex-row sm:items-center">
			<div class="min-w-0">
				<p class="font-semibold">{failed ? 'Episodes didn’t load' : 'Episode titles are still on their way'}</p>
				<p class="mt-0.5 text-small text-ink-2">
					{failed
						? 'The episode source isn’t responding. This is usually brief.'
						: 'Numbers are shown for now. Titles usually arrive within a minute.'}
				</p>
			</div>
			<button
				type="button"
				class="see-all inline-flex shrink-0 items-center gap-2 bg-surface-2 sm:ml-auto"
				disabled={retrying}
				onclick={onretry}
			>
				<ArrowClockwiseIcon aria-hidden="true" class={retrying ? 'animate-spin' : ''} />
				{retrying ? 'Retrying…' : 'Try again'}
			</button>
		</div>
	{/if}

	{#if pending && loadingView === 'grid'}
		<ol class="ep-grid" aria-busy="true" aria-label="Loading episodes">
			{#each { length: 40 }, i (i)}
				<li class="ep-cell animate-pulse !shadow-none"></li>
			{/each}
		</ol>
	{:else if pending}
		<ol class="grid gap-1" aria-busy="true" aria-label="Loading episodes">
			{#each { length: 6 }, i (i)}
				<li class="ep-row has-still animate-pulse">
					<span class="n num max-sm:hidden">&nbsp;</span>
					<span class="aspect-video w-28 rounded-sm bg-surface-1 sm:w-40"></span>
					<span class="min-w-0">
						<span class="block w-2/3 rounded-sm bg-surface-1 text-card">&nbsp;</span>
						<span class="mt-0.5 block w-1/3 rounded-sm bg-surface-1 text-label">&nbsp;</span>
					</span>
					<span class="size-4.5"></span>
				</li>
			{/each}
		</ol>
	{:else if episodes.length === 0 && !failed}
		<p class="rounded-md bg-surface-1 p-4 text-ink-2 inset-ring inset-ring-line">
			{#if next && mounted}Episode {next.episode} airs {formatDayTimeZone(next.airingAt)}.
			{:else}No episodes have aired yet.{/if}
		</p>
	{:else if episodes.length}
		{#if ranges.length > 1}
			<div bind:this={rangeRow} class="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="group" aria-label="Episode range">
				{#each ranges as r, i (r.label)}
					<button
						type="button"
						class={['chip num shrink-0 !h-9 transition-colors pointer-coarse:!h-11', i === activeIndex ? '!bg-surface-3 !text-ink' : 'hover:text-ink']}
						aria-pressed={i === activeIndex}
						onclick={() => (rangeIndex = i)}>{r.label}</button
					>
				{/each}
			</div>
		{/if}
		{#if view === 'grid'}
			<ol class="ep-grid">
				{#each visible as e (e.number)}
					{@const s = stateOf(e)}
					{@const cls = ['ep-cell num', s && `is-${s}`, (e.filler === true || e.recap === true) && 'is-filler']}
					<li>
						{#if s === 'upcoming'}
							<span class={cls} id="ep-{e.number}"
								><span aria-hidden="true">{e.number}</span><span class="sr-only">{cellLabel(e, s)}</span></span
							>
						{:else}
							<a
								href={watchHref(e.number)}
								class={cls}
								id="ep-{e.number}"
								aria-label={cellLabel(e, s)}
								aria-current={s === 'current' ? 'true' : undefined}>{e.number}</a
							>
						{/if}
					</li>
				{/each}
			</ol>
			{#if hasFiller}
				<p class="mt-3 flex items-center gap-item text-label text-ink-3">
					<span class="ep-dot" aria-hidden="true"></span>Filler or recap
				</p>
			{/if}
		{:else}
			<ol class={['ep-list grid gap-1', !stills && '2xl:block 2xl:columns-2 2xl:gap-x-group']}>
				{#each visible as e (e.number)}
					{@const s = stateOf(e)}
					<li class={[!stills && '2xl:mb-tight 2xl:break-inside-avoid']}>
						<EpisodeRow
							ep={e}
							href={watchHref(e.number)}
							state={s}
							{pad}
							still={stills}
							spoiler={spoils(e)}
							share={s === 'current' && entry ? watchedShare(entry) : 0}
							left={s === 'current' && entry ? timeLeft(entry) : null}
							airs={s === 'upcoming' ? airsFor(e) : null}
						/>
					</li>
				{/each}
			</ol>
		{/if}
	{/if}
</section>
