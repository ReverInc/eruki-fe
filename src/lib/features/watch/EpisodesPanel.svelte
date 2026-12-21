<script lang="ts">
	import { tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { ArrowClockwiseIcon, CalendarBlankIcon, CaretDownIcon, HashIcon } from 'phosphor-svelte';
	import EpisodeRow from '#lib/ui/EpisodeRow.svelte';
	import { episodeRanges, isUpcoming, rangeForEpisode } from '#lib/domain/episodes.ts';
	import { formatDay, formatDayTimeZone } from '#lib/domain/airing.ts';
	import { nextUp, timeLeft, watchedShare, type HistoryEntry } from '#lib/domain/progress.ts';
	import { formatCount } from '#lib/domain/text.ts';
	import { spoilers } from '#lib/features/watch/spoilers.svelte.ts';
	import type { Episode } from '#lib/api/schemas/anime.ts';

	/**
	 * The watch page's episode list, beside the player on wide screens and under
	 * it on narrow ones. It scrolls itself to the playing episode, never the
	 * page. Long series show a hundred at a time, starting with the playing one.
	 */
	let {
		episodes,
		total,
		next,
		current,
		entry,
		watchHref,
		pending,
		failed,
		provisional,
		retrying,
		onretry
	}: {
		episodes: Episode[];
		total: number | null;
		next: { episode: number; airingAt: number } | null;
		/** The episode on screen. */
		current: number;
		entry: HistoryEntry | null;
		watchHref: (n: number) => string;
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
	const pad = $derived(Math.max(2, String(episodes.at(-1)?.number ?? 0).length));
	const ranges = $derived(episodeRanges(episodes.length));
	const watchedUpTo = $derived(entry ? (entry.completed ? entry.episodeNumber : entry.episodeNumber - 1) : 0);
	// Titles past the next episode blur with Hide spoilers; the one on screen never does.
	const up = $derived(entry ? Math.max(nextUp(entry) ?? 0, current) : null);

	// Follows the playing episode until the viewer picks another range.
	let picked = $state<{ index: number; for: number } | null>(null);
	const activeIndex = $derived.by(() => {
		if (picked && picked.for === current) return picked.index;
		const at = rangeForEpisode(ranges, current);
		return at ? ranges.indexOf(at) : 0;
	});
	const visible = $derived.by(() => {
		const r = ranges[activeIndex];
		return ranges.length > 1 && r ? episodes.filter((e) => e.number >= r.start && e.number <= r.end) : episodes;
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

	const resuming = $derived(entry && !entry.completed && entry.episodeNumber === current ? entry : null);

	let list: HTMLOListElement | undefined = $state();

	/** Scrolls the list, not the page, so the row sits in the middle. */
	function centre(n: number): void {
		if (!list) return;
		const row = list.querySelector<HTMLElement>(`#ep-${n}`);
		if (!row) return;
		list.scrollTop = row.offsetTop - list.clientHeight / 2 + row.offsetHeight / 2;
	}

	$effect(() => {
		const n = current;
		void visible;
		if (pending) return;
		void tick().then(() => centre(n));
	});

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
		if (isUpcoming(target, next)) {
			jumpError = `Episode ${n} hasn’t aired yet.`;
			return;
		}
		jumpError = '';
		jump = '';
		await goto(watchHref(n), { reset: false });
	}
</script>

<section
	class="flex flex-col overflow-hidden rounded-lg bg-surface-1 ring ring-line"
	aria-labelledby="eps"
>
	<div class="flex flex-wrap items-center gap-3 px-4 pt-4 pb-3">
		<div class="min-w-0">
			<h2 id="eps" class="font-display text-heading">Episodes</h2>
			{#if episodes.length}
				<p class="num text-label text-ink-3">{total ? `${formatCount(aired)} of ${formatCount(total)} aired` : `${formatCount(aired)} aired`}</p>
			{/if}
		</div>
		{#if episodes.length > 24}
			<form class="ml-auto" onsubmit={go} novalidate>
				<label class="relative block">
					<span class="sr-only">Go to episode</span>
					<HashIcon class="absolute top-1/2 left-3 -translate-y-1/2 size-3.5 text-ink-3" aria-hidden="true" />
					<input
						bind:value={jump}
						inputmode="numeric"
						enterkeyhint="go"
						placeholder="Go to"
						aria-describedby={jumpError ? 'go-error' : undefined}
						aria-invalid={jumpError ? 'true' : undefined}
						class="h-11 w-24 rounded-md bg-surface-2 pr-3 pl-8 text-small pointer-coarse:text-body placeholder:text-ink-3 focus:ring-2 focus:ring-accent focus:ring-inset focus:outline-none"
					/>
				</label>
			</form>
		{/if}
		{#if ranges.length > 1}
			<label class="relative basis-full">
				<span class="sr-only">Episode range</span>
				<select
					class="select num !h-10 w-full"
					value={activeIndex}
					onchange={(e) => (picked = { index: Number(e.currentTarget.value), for: current })}
				>
					{#each ranges as r, i (r.label)}
						<option value={i}>Episodes {r.label}</option>
					{/each}
				</select>
				<CaretDownIcon
					class="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink-3"
					aria-hidden="true"
				/>
			</label>
		{/if}
	</div>
	{#if jumpError}<p id="go-error" role="alert" class="-mt-1 px-4 pb-3 text-small text-ink-2">{jumpError}</p>{/if}

	{#if failed || provisional}
		<div class="mx-2 mb-2 flex items-center gap-3 rounded-md bg-surface-2 p-3">
			<p class="min-w-0 text-small text-ink-2">
				{failed ? 'Episodes didn’t load.' : 'Episode titles are still on their way.'}
			</p>
			<button
				type="button"
				class="ml-auto inline-flex min-h-11 shrink-0 items-center gap-item text-small font-semibold text-ink-2 hover:text-ink"
				disabled={retrying}
				onclick={onretry}
			>
				<ArrowClockwiseIcon aria-hidden="true" class={retrying ? 'animate-spin' : ''} />
				{retrying ? 'Retrying…' : 'Try again'}
			</button>
		</div>
	{/if}

	{#if pending}
		<ol class="grid gap-1 px-2 pb-2" aria-busy="true" aria-label="Loading episodes">
			{#each { length: 6 }, i (i)}
				<li class="h-14 animate-pulse rounded-md bg-surface-2"></li>
			{/each}
		</ol>
	{:else if visible.length}
		<ol
			bind:this={list}
			class="ep-list ep-scroll relative max-h-[420px] min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2 lg:max-h-none"
		>
			{#each visible as e (e.number)}
				{@const s = stateOf(e)}
				<li>
					<EpisodeRow
						ep={e}
						href={watchHref(e.number)}
						state={s}
						{pad}
						compact
						spoiler={spoilers.hide && up !== null && e.number > up}
						share={s === 'current' && resuming ? watchedShare(resuming) : 0}
						left={s === 'current' && resuming ? timeLeft(resuming) : null}
						airs={s === 'upcoming' ? airsFor(e) : null}
					/>
				</li>
			{/each}
		</ol>
	{:else if !failed}
		<p class="px-4 pb-4 text-small text-ink-2">No episodes have aired yet.</p>
	{/if}

	{#if next && mounted}
		<p class="num flex items-center gap-item border-t border-line px-4 py-3 text-small text-ink-2">
			<CalendarBlankIcon class="size-4.5 shrink-0 text-accent" aria-hidden="true" />
			<span>Ep {next.episode} airs {formatDayTimeZone(next.airingAt)}</span>
		</p>
	{/if}
</section>
