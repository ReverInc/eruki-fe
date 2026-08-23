<script lang="ts">
	import { dayWindow } from '$lib/domain/airing';
	import { slugify } from '$lib/domain/slug';
	import Chip from '$lib/ui/Chip.svelte';
	import type { ScheduleItem } from '$lib/api/schemas/anime';

	let { items }: { items: ScheduleItem[] } = $props();

	const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
	const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

	const today = new Date();
	const days = Array.from(
		{ length: 7 },
		(_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)
	);

	let selectedDay = $state(0);

	let dayItems = $derived.by(() => {
		const { from, to } = dayWindow(days[selectedDay]);
		return items
			.filter((it) => it.airingAt >= from && it.airingAt < to)
			.sort((a, b) => a.airingAt - b.airingAt);
	});

	function timeLabel(airingAt: number): string {
		const d = new Date(airingAt * 1000);
		return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
	}
</script>

<div
	class="flex flex-col gap-3 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-3"
	style="border: var(--border-hairline);"
>
	<div class="flex items-baseline justify-between">
		<h3 class="text-[13px] font-bold uppercase text-[var(--color-text-secondary)]">Airing schedule</h3>
		<span class="text-[11px] text-[var(--color-text-muted)]">Estimated</span>
	</div>

	<div class="flex justify-between gap-1">
		{#each days as day, i (i)}
			<button
				type="button"
				class="flex flex-1 flex-col items-center gap-0.5 rounded-[var(--radius-md)] py-1.5 transition {i ===
				selectedDay
					? 'text-[var(--color-accent)]'
					: 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-elevated)]'}"
				onclick={() => (selectedDay = i)}
			>
				<span class="font-bold {i === selectedDay ? 'text-[15px]' : 'text-[13px]'}">
					{WEEKDAYS[day.getDay()]}
				</span>
				<span class="text-[11px] text-[var(--color-text-muted)]">{MONTHS[day.getMonth()]} {day.getDate()}</span>
			</button>
		{/each}
	</div>

	<div class="flex flex-col gap-1.5">
		{#if dayItems.length === 0}
			<p class="py-4 text-center text-sm text-[var(--color-text-muted)]">Nothing scheduled.</p>
		{:else}
			{#each dayItems as item (`${item.anime.id}-${item.episode}`)}
				<a
					href="/watch/{item.anime.id}/{slugify(item.anime.title.romaji)}?ep={item.episode}"
					class="flex items-center gap-2 rounded-[var(--radius-sm)] px-1 py-1 transition hover:bg-[var(--color-bg-elevated)]"
				>
					<span class="font-mono text-xs text-[var(--color-text-muted)]">{timeLabel(item.airingAt)}</span>
					<span class="line-clamp-1 flex-1 text-sm text-[var(--color-text-primary)]">{item.anime.title.romaji}</span>
					<Chip mono>EP {item.episode}</Chip>
				</a>
			{/each}
		{/if}
	</div>

	<a href="/schedule" class="text-center text-sm text-[var(--color-accent)] hover:underline">View more</a>
</div>
