<script lang="ts">
	import { tick } from 'svelte';
	import { ArrowClockwiseIcon, HashIcon } from 'phosphor-svelte';
	import EpisodeRow from '#lib/ui/EpisodeRow.svelte';
	import { episodeRanges, isUpcoming, rangeForEpisode } from '#lib/domain/episodes.ts';
	import { formatDay, formatDayTime, zoneLabel } from '#lib/domain/airing.ts';
	import { timeLeft, watchedShare, type HistoryEntry } from '#lib/domain/progress.ts';
	import type { Episode } from '#lib/api/schemas/anime.ts';

	/**
	 * The title page's episode list. Upcoming episodes are rows that aren't
	 * links. Over 24 episodes a jump box appears; over 100 the list is paged in
	 * hundreds so a long series doesn't render a thousand rows at once.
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
	$effect(() => {
		mounted = true;
	});

	const aired = $derived(episodes.filter((e) => !isUpcoming(e, next)).length);
	const stills = $derived(episodes.some((e) => e.image));
	const pad = $derived(Math.max(2, String(episodes.at(-1)?.number ?? 0).length));
	const ranges = $derived(episodeRanges(episodes.length));
	const current = $derived(entry && !entry.completed ? entry.episodeNumber : null);
	const watchedUpTo = $derived(entry ? (entry.completed ? entry.episodeNumber : entry.episodeNumber - 1) : 0);

	// Open on the range that holds the viewer's episode, else the first.
	let rangeIndex = $state<number | null>(null);
	const activeIndex = $derived.by(() => {
		if (rangeIndex !== null) return rangeIndex;
		const at = entry ? rangeForEpisode(ranges, entry.episodeNumber) : null;
		return at ? ranges.indexOf(at) : 0;
	});
	const visible = $derived.by(() => {
		const r = ranges[activeIndex];
		return ranges.length > 1 && r ? episodes.filter((e) => e.number >= r.start && e.number <= r.end) : episodes;
	});

	const summary = $derived.by(() => {
		const parts: string[] = [];
		if (episodes.length) parts.push(total ? `${aired} of ${total} aired` : `${aired} aired`);
		if (next && mounted) parts.push(`Ep ${next.episode} airs ${formatDayTime(next.airingAt)} ${zoneLabel()}`);
		return parts.join(' · ');
	});

	function stateOf(e: Episode): 'watched' | 'current' | 'upcoming' | null {
		if (isUpcoming(e, next)) return 'upcoming';
		if (e.number === current) return 'current';
		if (e.number <= watchedUpTo) return 'watched';
		return null;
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
			jumpError = `There's no episode ${jump.trim() || 'with that number'}.`;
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
		{#if episodes.length > 24}
			<form class="ml-auto" onsubmit={go} novalidate>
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
		{/if}
	</div>
	{#if jumpError}<p id="jump-error" role="alert" class="-mt-2 mb-3 text-small text-ink-2">{jumpError}</p>{/if}

	{#if failed || provisional}
		<div class="mb-4 flex flex-col items-start gap-3 rounded-md bg-surface-1 p-4 inset-ring inset-ring-line sm:flex-row sm:items-center">
			<div class="min-w-0">
				<p class="font-semibold">{failed ? "Episodes didn't load" : 'Episode titles are still on their way'}</p>
				<p class="mt-0.5 text-small text-ink-2">
					{failed
						? 'The episode source is not responding. This is usually brief.'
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
				{retrying ? 'Checking' : 'Try again'}
			</button>
		</div>
	{/if}

	{#if pending}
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
			{#if next && mounted}Episode {next.episode} airs {formatDayTime(next.airingAt)} {zoneLabel()}.
			{:else}No episodes have aired yet.{/if}
		</p>
	{:else if episodes.length}
		{#if ranges.length > 1}
			<div class="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="group" aria-label="Episode range">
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
		<ol class="ep-list grid gap-1 2xl:block 2xl:columns-2 2xl:gap-x-group">
			{#each visible as e (e.number)}
				{@const s = stateOf(e)}
				<li class="2xl:mb-tight 2xl:break-inside-avoid">
					<EpisodeRow
						ep={e}
						href={watchHref(e.number)}
						state={s}
						{pad}
						still={stills}
						share={s === 'current' && entry ? watchedShare(entry) : 0}
						left={s === 'current' && entry ? timeLeft(entry) : null}
						airs={s === 'upcoming' ? airsFor(e) : null}
					/>
				</li>
			{/each}
		</ol>
	{/if}
</section>
