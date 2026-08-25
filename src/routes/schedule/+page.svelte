<script lang="ts">
	import { goto } from '$app/navigation';
	import { dayWindow, formatCountdown } from '$lib/domain/airing';
	import { slugify } from '$lib/domain/slug';
	import ScheduleDayStrip, { type DayOption } from '$lib/features/schedule/ScheduleDayStrip.svelte';
	import ScheduleRows from '$lib/features/schedule/ScheduleRows.svelte';
	import Seo from '$lib/ui/Seo.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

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

	// "Today" is fixed for the lifetime of this component instance (this page
	// is not a live clock), matching the home page's ScheduleBand.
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

	// The strip carries a count per day, so the whole week has to be bucketed,
	// not just the day on screen.
	const dayOptions = $derived<DayOption[]>(
		weekDates.map((date) => {
			const { from, to } = dayWindow(date);
			return {
				id: toISODate(date),
				date,
				count: data.items.filter((it) => it.airingAt >= from && it.airingAt < to).length
			};
		})
	);

	function jumpTo(iso: string): void {
		goto(`/schedule?d=${iso}`);
	}

	function selectDay(day: Date): void {
		goto(`/schedule?d=${toISODate(day)}`);
	}

	function shiftWeek(delta: number): void {
		goto(`/schedule?d=${toISODate(addDays(selectedDate, delta * 7))}`);
	}

	const jumps = [
		{ iso: yesterdayISO, label: 'Yesterday' },
		{ iso: todayISO, label: 'Today' },
		{ iso: tomorrowISO, label: 'Tomorrow' }
	];

	/**
	 * The day you are already on reads as selected, not as unavailable. The
	 * previous version disabled it, which rendered "Today" at 40% opacity on the
	 * page's default view - the one state where it should be the clearest.
	 */
	function jumpClass(active: boolean): string {
		const base =
			'rounded-[var(--radius-md)] px-3 py-1.5 text-[13px] font-semibold transition-colors duration-[var(--transition-fast)]';
		return active
			? `${base} bg-[var(--color-accent-10)] text-[var(--color-accent)]`
			: `${base} bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-highest)] hover:text-[var(--color-text-primary)]`;
	}
</script>

<Seo
	title="Airing schedule"
	description="This week's TV anime broadcast schedule, day by day, in your own timezone."
/>

<div class="mx-auto flex w-full max-w-[1760px] flex-col gap-6 px-4 py-6 lg:px-8">
	{#if highlights.length > 0}
		<section class="flex flex-col gap-2">
			<h2 class="text-[13px] font-bold uppercase tracking-[0.04em] text-[var(--color-text-secondary)]">
				Up next
			</h2>
			<!-- Panels rather than 16:9 banners: the only image available is the 2:3
			     cover, and cropping it to landscape cut through the artwork on every
			     card. -->
			<div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
				{#each highlights as item (`${item.anime.id}-${item.episode}`)}
					<a
						href="/watch/{item.anime.id}/{slugify(item.anime.title.romaji)}?ep={item.episode}"
						class="flex items-center gap-3 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-2 transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-elevated)]"
						style="border: var(--border-hairline);"
					>
						<div
							class="h-[72px] w-[52px] shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)]"
						>
							{#if item.anime.coverImage}
								<img
									src={item.anime.coverImage}
									alt=""
									aria-hidden="true"
									loading="lazy"
									referrerpolicy="no-referrer"
									class="h-full w-full object-cover"
								/>
							{/if}
						</div>
						<div class="flex min-w-0 flex-1 flex-col gap-1">
							<span class="line-clamp-2 text-[13px] font-semibold leading-tight text-[var(--color-text-primary)]">
								{item.anime.title.romaji}
							</span>
							<span class="font-mono text-[11px] text-[var(--color-accent)]">EP {item.episode}</span>
							<span class="font-mono text-[11px] text-[var(--color-text-muted)]">
								in {formatCountdown((item.airingAt - now) * 1000)}
							</span>
						</div>
					</a>
				{/each}
			</div>
		</section>
	{/if}

	<div class="flex flex-wrap items-center justify-between gap-2">
		<div class="flex gap-2">
			{#each jumps as jump (jump.iso)}
				<button
					type="button"
					class={jumpClass(data.selected === jump.iso)}
					aria-current={data.selected === jump.iso ? 'date' : undefined}
					onclick={() => jumpTo(jump.iso)}
				>
					{jump.label}
				</button>
			{/each}
		</div>
		<div class="flex gap-2">
			<button type="button" class={jumpClass(false)} onclick={() => shiftWeek(-1)}>
				Previous week
			</button>
			<button type="button" class={jumpClass(false)} onclick={() => shiftWeek(1)}>Next week</button>
		</div>
	</div>

	<ScheduleDayStrip
		days={dayOptions}
		selectedId={data.selected}
		onselect={(iso) => selectDay(parseISODate(iso))}
	/>

	<ScheduleRows items={dayItems} {now} />
</div>
