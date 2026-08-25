<script lang="ts">
	/**
	 * The week as a line of full day names rather than seven equal pills. The
	 * selected day is the only one at full size and full contrast, so the strip
	 * reads as a sentence with one word emphasised instead of a row of buttons
	 * competing for attention.
	 */
	export interface DayOption {
		date: Date;
		/** Whatever the caller keys selection on - an offset or an ISO string. */
		id: string;
		count: number;
	}

	let {
		days,
		selectedId,
		onselect
	}: {
		days: DayOption[];
		selectedId: string;
		onselect: (id: string) => void;
	} = $props();

	const WEEKDAYS = [
		'Sunday',
		'Monday',
		'Tuesday',
		'Wednesday',
		'Thursday',
		'Friday',
		'Saturday'
	];
	const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
</script>

<div
	class="-mx-4 flex items-baseline gap-3 overflow-x-auto px-4 pb-2 lg:-mx-8 lg:px-8"
	role="tablist"
	aria-label="Airing day"
>
	{#each days as day, i (day.id)}
		{@const selected = day.id === selectedId}
		{#if i > 0}
			<span aria-hidden="true" class="shrink-0 text-2xl font-light text-[var(--color-text-muted)] md:text-3xl">
				/
			</span>
		{/if}
		<button
			type="button"
			role="tab"
			aria-selected={selected}
			class="flex shrink-0 flex-col items-start transition-colors duration-[var(--transition-fast)] {selected
				? 'text-[var(--color-text-primary)]'
				: 'text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'}"
			onclick={() => onselect(day.id)}
		>
			<span
				class="leading-none tracking-[-0.02em] {selected
					? 'text-[26px] font-extrabold md:text-[40px]'
					: 'text-[22px] font-bold md:text-[32px]'}"
			>
				{WEEKDAYS[day.date.getDay()]}
			</span>
			<span class="mt-1 flex items-center gap-1.5 font-mono text-[11px]">
				<span class={selected ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-muted)]'}>
					{MONTHS[day.date.getMonth()]}
					{day.date.getDate()}
				</span>
				{#if day.count > 0}
					<span class="text-[var(--color-text-muted)]">{day.count} eps</span>
				{/if}
			</span>
		</button>
	{/each}
</div>
