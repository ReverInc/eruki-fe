<script lang="ts">
	import { onMount } from 'svelte';
	import { goto, refreshAll } from '$app/navigation';
	import { ArrowClockwiseIcon, CaretLeftIcon, CaretRightIcon } from 'phosphor-svelte';
	import { Segmented } from '#lib/components/ui/segmented/index.ts';
	import Art from '#lib/ui/Art.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import Seo from '#lib/ui/Seo.svelte';
	import { dayWindow, formatCountdown, zoneLabel } from '#lib/domain/airing.ts';
	import { infoHref, mainTitle } from '#lib/domain/title.ts';
	import { slugify } from '#lib/domain/slug.ts';
	import { readLocalHistory } from '#lib/features/history/local-history.ts';
	import { readSaved } from '#lib/features/library/saved.svelte.ts';
	import { getPref, setPref } from '#lib/features/watch/prefs.ts';
	import type { ScheduleItem } from '#lib/api/schemas/anime.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	/**
	 * Days and times belong to the viewer's zone, which only the browser knows,
	 * so the list is built after mount. Before that the page shows the week's
	 * dates (plain calendar dates, the same everywhere) over a quiet skeleton.
	 */
	let nowMs = $state<number | null>(null);
	let zone = $state('');

	/** "My shows" are titles in this browser's history or Saved list. */
	type Scope = 'all' | 'mine';
	let scope = $state<Scope>('all');
	let mine = $state(new Set<number>());
	const SCOPES: { value: Scope; label: string }[] = [
		{ value: 'all', label: 'All' },
		{ value: 'mine', label: 'My shows' }
	];
	function pickScope(value: Scope): void {
		scope = value;
		setPref('pref:schedule', value);
	}

	const iso = (d: Date) =>
		`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
	const fromISO = (s: string) => {
		const [y, m, d] = s.split('-').map(Number);
		return new Date(y!, m! - 1, d!);
	};
	const shift = (s: string, days: number) => {
		const d = fromISO(s);
		return iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));
	};

	const todayISO = $derived(nowMs === null ? null : iso(new Date(nowMs)));
	const selected = $derived(data.picked ?? todayISO);
	const week = $derived(Array.from({ length: 7 }, (_, i) => shift(data.weekStart, i)));

	onMount(() => {
		mine = new Set([...readLocalHistory().map((e) => e.animeId), ...readSaved().map((s) => s.animeId)]);
		scope = getPref('pref:schedule', 'all') === 'mine' ? 'mine' : 'all';
		nowMs = Date.now();
		zone = zoneLabel();
		const timer = setInterval(() => (nowMs = Date.now()), 30_000);
		// The server guessed "today" in UTC; the viewer's today can sit in the next or previous week.
		const today = iso(new Date());
		if (!data.picked && !week.includes(today)) goto(`/schedule?d=${today}`, { replaceState: true });
		return () => clearInterval(timer);
	});

	function itemsOn(day: string): ScheduleItem[] {
		const { from, to } = dayWindow(fromISO(day));
		return data.items
			.filter((it) => it.airingAt >= from && it.airingAt < to && (scope === 'all' || mine.has(it.anime.id)))
			.sort((a, b) => a.airingAt - b.airingAt);
	}

	const counts = $derived(nowMs === null ? null : new Map(week.map((d) => [d, itemsOn(d).length])));
	const dayItems = $derived(nowMs === null || !selected ? [] : itemsOn(selected));
	const isToday = $derived(selected !== null && selected === todayISO);

	/** Airings grouped by their exact start time, so one time label covers a slot. */
	const slots = $derived.by(() => {
		const out: Array<{ at: number; items: ScheduleItem[] }> = [];
		for (const it of dayItems) {
			const last = out.at(-1);
			if (last && last.at === it.airingAt) last.items.push(it);
			else out.push({ at: it.airingAt, items: [it] });
		}
		return out;
	});
	const firstUpcoming = $derived(nowMs === null ? -1 : slots.findIndex((s) => s.at * 1000 > nowMs!));

	const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });
	const weekdayLong = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
	const monthDay = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
	const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });

	const weekLabel = $derived.by(() => {
		const [a, b] = [fromISO(week[0]!), fromISO(week[6]!)];
		return a.getMonth() === b.getMonth()
			? `${a.getDate()}–${monthDay.format(b)}`
			: `${monthDay.format(a)} – ${monthDay.format(b)}`;
	});
	const thisWeek = $derived(todayISO !== null && week.includes(todayISO));

	function startsIn(ms: number): string {
		const c = formatCountdown(ms);
		return c === 'now' ? 'Starting now' : `in ${c}`;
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
</script>

<Seo title="Airing schedule" description="This week’s TV anime broadcasts, day by day, in your own time zone." />

<div class="wrap grid gap-block pt-8 pb-page md:pt-12">
	<header class="flex items-end gap-x-6 gap-y-3">
		<div class="min-w-0 flex-1">
			<p class="eyebrow mb-item">{thisWeek ? 'This week' : 'Schedule'}</p>
			<h1 class="font-display text-display">
				<span class="sr-only">Airing schedule, </span><span class="num">{weekLabel}</span>
			</h1>
			<p class="mt-item min-h-[1lh] text-label text-ink-3">{zone ? `Times in your time zone (${zone})` : ''}</p>
		</div>
		<div class="mb-7 flex shrink-0 items-center gap-1">
			{#if todayISO && !thisWeek}
				<a class="see-all mr-2" href="/schedule?d={todayISO}">Today</a>
			{/if}
			<a class="icon-btn" href="/schedule?d={shift(week[0]!, -7)}" aria-label="Previous week"
				><CaretLeftIcon aria-hidden="true" /></a
			>
			<a class="icon-btn" href="/schedule?d={shift(week[0]!, 7)}" aria-label="Next week"
				><CaretRightIcon aria-hidden="true" /></a
			>
		</div>
	</header>

	<nav aria-label="Day">
		<ol class="grid grid-cols-7 gap-1 rounded-lg bg-surface-1 p-1 ring ring-line sm:gap-2 sm:p-2">
			{#each week as day (day)}
				{@const date = fromISO(day)}
				{@const count = counts?.get(day)}
				<li>
					<a
						href="/schedule?d={day}"
						data-sveltekit-reset="false"
						aria-current={day === selected ? 'date' : undefined}
						class="group grid place-items-center gap-0.5 rounded-md px-0.5 py-3 text-ink-2 transition-colors duration-(--duration-fast) hover:bg-surface-2 hover:text-ink aria-[current=date]:bg-surface-3 aria-[current=date]:text-ink md:py-3"
					>
						<span class="text-caption sm:text-label sm:font-semibold {day === todayISO ? 'text-accent' : ''}"
							>{#if day === todayISO}<span class="sr-only">Today, </span>{/if}{weekday.format(date)}</span
						>
						<span class="num font-display text-figure-sm sm:text-figure md:text-figure-lg {day === todayISO ? 'text-accent' : ''}">{date.getDate()}</span>
						<span class="num min-h-[1lh] text-caption font-normal whitespace-nowrap text-ink-3"
							>{count === undefined ? '' : count === 0 ? '–' : `${count} ep${count === 1 ? '' : 's'}`}</span
						>
					</a>
				</li>
			{/each}
		</ol>
	</nav>

	{#if data.failed}
		<Notice title="The schedule didn’t load" body="The catalogue isn’t responding. This is usually brief." alert>
			{#snippet action()}
				<button
					type="button"
					class="see-all inline-flex items-center gap-2 bg-surface-2"
					disabled={retrying}
					onclick={retry}
					><ArrowClockwiseIcon aria-hidden="true" class={retrying ? 'animate-spin' : ''} />{retrying
						? 'Retrying…'
						: 'Try again'}</button
				>
			{/snippet}
		</Notice>
	{:else if nowMs === null || !selected}
		<!-- Placeholder slots on the real slot grid, each card as tall as one with its poster. -->
		<ol class="grid gap-group" aria-busy="true" aria-label="Loading schedule">
			{#each { length: 5 } as _, i (i)}
				<li class="grid animate-pulse grid-cols-[56px_1fr] gap-3 md:grid-cols-[84px_1fr] md:gap-5">
					<span></span>
					<div class="flex rounded-md bg-surface-1 p-inset ring ring-line">
						<span class="aspect-poster w-11 rounded-sm bg-surface-2"></span>
					</div>
				</li>
			{/each}
		</ol>
	{:else}
		<section aria-labelledby="day-title" class="grid gap-group">
			<div class="flex flex-wrap items-center justify-between gap-3">
				<h2 id="day-title" class="font-display text-heading">{weekdayLong.format(fromISO(selected))}</h2>
				<Segmented value={scope} options={SCOPES} label="Show" class="w-fit" onchange={pickScope} />
			</div>
			{#if slots.length === 0}
				{#if scope === 'mine' && mine.size === 0}
					<Notice title="No shows of yours yet" body="Titles you watch or save show up here when they air." />
				{:else if scope === 'mine'}
					<Notice title="None of your shows air this day" body="Pick another day, or show all airings." />
				{:else}
					<Notice title="Nothing airs this day" body="Pick another day, or go to next week." />
				{/if}
			{:else}
				<ol class="grid gap-group">
					{#each slots as slot, i (slot.at)}
						{@const aired = slot.at * 1000 <= nowMs}
						{#if isToday && i === firstUpcoming}
							<li class="flex items-center gap-3 py-1 text-label font-semibold text-accent" aria-label="Now">
								<span aria-hidden="true" class="size-2 rounded-full bg-accent"></span>Now
								<span aria-hidden="true" class="h-px flex-1 bg-accent/40"></span>
							</li>
						{/if}
						<li class="grid grid-cols-[56px_1fr] gap-3 md:grid-cols-[84px_1fr] md:gap-5">
							<time
								datetime={new Date(slot.at * 1000).toISOString()}
								class="num pt-3 font-display text-figure-sm md:pt-4 md:text-figure {aired ? 'text-ink-3' : 'text-ink'}"
								>{time.format(slot.at * 1000)}</time
							>
							<ul class="grid gap-item md:grid-cols-2 xl:grid-cols-3">
								{#each slot.items as item (`${item.anime.id}-${item.episode}`)}
									{@const name = mainTitle(item.anime.title)}
									<li>
										<a
											href={aired
												? `/watch/${item.anime.id}/${slugify(item.anime.title.romaji)}?ep=${item.episode}`
												: infoHref(item.anime)}
											class="flex h-full items-center gap-inset rounded-md bg-surface-1 p-inset ring ring-line transition-colors duration-(--duration-fast) hover:bg-surface-2"
										>
											<Art
												src={item.anime.coverImage}
												title={name}
												tint={item.anime.coverColor}
												quiet
												class="aspect-poster w-11 shrink-0 rounded-sm {aired ? '' : 'opacity-90'}"
											/>
											<span class="min-w-0 flex-1">
												<span class="clamp-2 text-card {aired ? 'text-ink-2' : 'text-ink'}"
													>{name}</span
												>
												<span class="dot-sep num mt-0.5 block text-label text-ink-3"
													><span>Episode {item.episode}</span>{#if aired}<span class="text-accent">Watch now</span
														>{:else}<span>{startsIn(slot.at * 1000 - nowMs)}</span>{/if}</span
												>
											</span>
										</a>
									</li>
								{/each}
							</ul>
						</li>
					{/each}
				</ol>
			{/if}
		</section>
	{/if}
</div>
