<script lang="ts">
	import { dayWindow, formatCountdown } from '$lib/domain/airing';
	import { slugify } from '$lib/domain/slug';
	import PosterCard from '$lib/ui/PosterCard.svelte';
	import type { ScheduleItem } from '$lib/api/schemas/anime';

	/**
	 * A rail, not the list from `/schedule`. Home is a page you scan, and an
	 * hour-grouped column of thirty rows stops the scan dead; the rail carries
	 * the same day-by-day answer in the same card the grid above it uses, so the
	 * eye keeps moving. The full list is one link away.
	 */
	let { items, days = 7 }: { items: ScheduleItem[]; days?: number } = $props();

	const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
	const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

	// Fixed for the lifetime of this instance; the band is not a live clock.
	const today = new Date();
	const nowSec = Math.floor(today.getTime() / 1000);

	const buckets = $derived.by(() =>
		Array.from({ length: days }, (_, offset) => {
			const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
			const { from, to } = dayWindow(date);
			const dayItems = items
				.filter((it) => it.airingAt >= from && it.airingAt < to)
				.sort((a, b) => a.airingAt - b.airingAt);
			return { id: String(offset), offset, date, items: dayItems };
		}).filter((bucket) => bucket.items.length > 0)
	);

	let selectedId = $state<string | null>(null);
	const active = $derived(buckets.find((b) => b.id === selectedId) ?? buckets[0] ?? null);

	function timeLabel(airingAt: number): string {
		const d = new Date(airingAt * 1000);
		return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
	}

	/** One slot, three tenses: already out, out soon, out at a clock time. */
	function caption(airingAt: number): string {
		if (airingAt <= nowSec) return 'Aired';
		const msUntil = (airingAt - nowSec) * 1000;
		if (msUntil < 24 * 3600 * 1000) return `in ${formatCountdown(msUntil)}`;
		return timeLabel(airingAt);
	}
</script>

{#if active}
	<section class="flex flex-col gap-3">
		<div class="flex flex-wrap items-center justify-between gap-3">
			<h2 class="text-[13px] font-bold uppercase tracking-[0.04em] text-[var(--color-text-secondary)]">
				Airing schedule
			</h2>
			<a href="/schedule" class="text-[13px] text-[var(--color-accent)] hover:underline">
				Full schedule
			</a>
		</div>

		<!-- A day with nothing airing is dropped rather than offered as a tab that
		     can only lead to an empty rail. -->
		<div class="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Airing day">
			{#each buckets as bucket (bucket.id)}
				{@const isActive = bucket.id === active.id}
				<button
					type="button"
					role="tab"
					aria-selected={isActive}
					class="flex shrink-0 items-baseline gap-1.5 rounded-[var(--radius-md)] px-3 py-1.5 transition-colors duration-[var(--transition-fast)] {isActive
						? 'bg-[var(--color-accent-25)] text-[var(--color-accent)]'
						: 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-elevated)]'}"
					onclick={() => (selectedId = bucket.id)}
				>
					<span class="text-[13px] font-bold">
						{bucket.offset === 0 ? 'Today' : WEEKDAYS[bucket.date.getDay()]}
					</span>
					<span class="font-mono text-[11px] opacity-70">
						{MONTHS[bucket.date.getMonth()]}
						{bucket.date.getDate()}
					</span>
				</button>
			{/each}
		</div>

		<div class="-mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2">
			{#each active.items as item (`${item.anime.id}-${item.episode}`)}
				<div class="w-[150px] shrink-0 snap-start sm:w-[170px]">
					<PosterCard
						anime={item.anime}
						href="/watch/{item.anime.id}/{slugify(item.anime.title.romaji)}?ep={item.episode}"
						badge="EP {item.episode}"
						caption={caption(item.airingAt)}
						showMeta={false}
					/>
				</div>
			{/each}
		</div>
	</section>
{/if}
