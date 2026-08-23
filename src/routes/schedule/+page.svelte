<script lang="ts">
	import { goto } from '$app/navigation';
	import { dayWindow, groupByHour } from '$lib/domain/airing';
	import { slugify } from '$lib/domain/slug';
	import Chip from '$lib/ui/Chip.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
	const MONTHS = [
		'Jan',
		'Feb',
		'Mar',
		'Apr',
		'May',
		'Jun',
		'Jul',
		'Aug',
		'Sep',
		'Oct',
		'Nov',
		'Dec'
	];

	function toISODate(date: Date): string {
		const y = date.getFullYear();
		const m = String(date.getMonth() + 1).padStart(2, '0');
		const d = String(date.getDate()).padStart(2, '0');
		return `${y}-${m}-${d}`;
	}

	function parseISODate(iso: string): Date {
		const [y, m, d] = iso.split('-').map(Number);
		return new Date(y, m - 1, d);
	}

	function addDays(date: Date, delta: number): Date {
		return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
	}

	function timeLabel(airingAt: number): string {
		const d = new Date(airingAt * 1000);
		return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
	}

	// "Today" is fixed for the lifetime of this component instance (this page
	// is not a live clock), matching the sibling ScheduleWidget's non-reactive
	// `today`.
	const today = new Date();
	const todayISO = toISODate(today);
	const yesterdayISO = toISODate(addDays(today, -1));
	const tomorrowISO = toISODate(addDays(today, 1));

	const selectedDate = $derived(parseISODate(data.selected));

	// Week days are derived from the selected ISO date via local Date(y,m,d)
	// construction, never from `weekStart` (a server-local unix instant) -
	// reading day/month fields off that on the client could disagree with the
	// server's timezone.
	const weekDates = $derived.by(() => {
		const sel = selectedDate;
		const start = new Date(sel.getFullYear(), sel.getMonth(), sel.getDate() - sel.getDay());
		return Array.from(
			{ length: 7 },
			(_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
		);
	});

	const now = $derived.by(() => {
		void data.weekStart; // recompute after navigating to a new week/day
		return Math.floor(Date.now() / 1000);
	});

	const weekContainsNow = $derived(now >= data.weekStart && now < data.weekStart + 7 * 86400);

	const highlights = $derived.by(() => {
		if (!weekContainsNow) return [];
		return [...data.items]
			.filter((it) => it.airingAt > now)
			.sort((a, b) => a.airingAt - b.airingAt)
			.slice(0, 3);
	});

	const dayItems = $derived.by(() => {
		const { from, to } = dayWindow(selectedDate);
		return data.items.filter((it) => it.airingAt >= from && it.airingAt < to);
	});

	const hourGroups = $derived(groupByHour(dayItems));

	function jumpTo(iso: string): void {
		goto(`/schedule?d=${iso}`);
	}

	function selectDay(day: Date): void {
		goto(`/schedule?d=${toISODate(day)}`);
	}

	function shiftWeek(delta: number): void {
		goto(`/schedule?d=${toISODate(addDays(selectedDate, delta * 7))}`);
	}
</script>

<svelte:head>
	<title>Airing schedule · Eruki</title>
</svelte:head>

<div class="mx-auto flex w-full max-w-[900px] flex-col gap-6 px-4 py-6">
	{#if highlights.length > 0}
		<div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
			{#each highlights as item (`${item.anime.id}-${item.episode}`)}
				<a
					href="/watch/{item.anime.id}/{slugify(item.anime.title.romaji)}?ep={item.episode}"
					class="group relative flex aspect-[16/9] flex-col justify-end overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)]"
					style="border: var(--border-hairline);"
				>
					{#if item.anime.coverImage}
						<img
							src={item.anime.coverImage}
							alt=""
							aria-hidden="true"
							loading="lazy"
							referrerpolicy="no-referrer"
							class="absolute inset-0 h-full w-full object-cover brightness-50 transition duration-[var(--transition-fast)] group-hover:brightness-[0.35]"
						/>
					{/if}
					<div
						class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
					></div>
					<div class="relative flex flex-col gap-1.5 p-3">
						<span class="line-clamp-1 text-sm font-bold text-[var(--color-text-primary)]"
							>{item.anime.title.romaji}</span
						>
						<div class="flex gap-1.5">
							<Chip mono>EP {item.episode}</Chip>
							<Chip mono>{timeLabel(item.airingAt)}</Chip>
						</div>
					</div>
				</a>
			{/each}
		</div>
	{/if}

	<div class="flex flex-wrap items-center justify-between gap-2">
		<div class="flex gap-2">
			<button
				type="button"
				class="rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] px-3 py-1.5 text-[13px] font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-highest)] hover:text-[var(--color-text-primary)]"
				onclick={() => jumpTo(yesterdayISO)}
			>
				Yesterday
			</button>
			<button
				type="button"
				class="rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] px-3 py-1.5 text-[13px] font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-highest)] hover:text-[var(--color-text-primary)] disabled:opacity-40"
				disabled={data.selected === todayISO}
				onclick={() => jumpTo(todayISO)}
			>
				Today
			</button>
			<button
				type="button"
				class="rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] px-3 py-1.5 text-[13px] font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-highest)] hover:text-[var(--color-text-primary)]"
				onclick={() => jumpTo(tomorrowISO)}
			>
				Tomorrow
			</button>
		</div>
		<div class="flex gap-2">
			<button
				type="button"
				class="rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] px-3 py-1.5 text-[13px] font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-highest)] hover:text-[var(--color-text-primary)]"
				onclick={() => shiftWeek(-1)}
			>
				Previous week
			</button>
			<button
				type="button"
				class="rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] px-3 py-1.5 text-[13px] font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-highest)] hover:text-[var(--color-text-primary)]"
				onclick={() => shiftWeek(1)}
			>
				Next week
			</button>
		</div>
	</div>

	<div class="flex justify-between gap-1">
		{#each weekDates as day (day.getTime())}
			{@const selected = day.getTime() === selectedDate.getTime()}
			<button
				type="button"
				class="flex flex-1 flex-col items-center gap-0.5 rounded-[var(--radius-md)] py-2 transition {selected
					? 'text-[var(--color-accent)]'
					: 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-elevated)]'}"
				onclick={() => selectDay(day)}
			>
				<span class={selected ? 'text-xl font-extrabold' : 'text-[15px] font-bold'}>
					{WEEKDAYS[day.getDay()]}
				</span>
				{#if selected}
					<span class="text-[11px] text-[var(--color-text-muted)]"
						>{MONTHS[day.getMonth()]} {day.getDate()}</span
					>
				{/if}
			</button>
		{/each}
	</div>

	{#if hourGroups.length === 0}
		<EmptyState message="Nothing scheduled this day." />
	{:else}
		<div class="flex flex-col gap-4">
			{#each hourGroups as group (group.hourLabel)}
				<div class="flex gap-3">
					<span class="w-12 shrink-0 pt-1.5 font-mono text-[13px] text-[var(--color-text-muted)]">
						{group.hourLabel}
					</span>
					<div class="flex flex-1 flex-col gap-1.5">
						{#each group.items as item (`${item.anime.id}-${item.episode}`)}
							<a
								href="/watch/{item.anime.id}/{slugify(item.anime.title.romaji)}?ep={item.episode}"
								class="flex items-center gap-3 rounded-[var(--radius-md)] p-1.5 transition hover:bg-[var(--color-bg-elevated)] {item.airingAt <
								now
									? 'opacity-50'
									: ''}"
							>
								<div
									class="h-14 w-10 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)]"
								>
									{#if item.anime.coverImage}
										<img
											src={item.anime.coverImage}
											alt={item.anime.title.romaji}
											loading="lazy"
											referrerpolicy="no-referrer"
											class="h-full w-full object-cover"
										/>
									{/if}
								</div>
								<span class="line-clamp-1 flex-1 text-sm font-semibold text-[var(--color-text-primary)]">
									{item.anime.title.romaji}
								</span>
								<span class="font-mono text-xs text-[var(--color-text-muted)]"
									>{timeLabel(item.airingAt)}</span
								>
								<Chip mono>EP {item.episode}</Chip>
							</a>
						{/each}
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
