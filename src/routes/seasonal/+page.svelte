<script lang="ts">
	import { goto, refreshAll } from '$app/navigation';
	import { ArrowClockwiseIcon, CaretDownIcon, CaretLeftIcon, CaretRightIcon } from 'phosphor-svelte';
	import PosterCard from '#lib/ui/cards/PosterCard.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageLinks from '#lib/ui/PageLinks.svelte';
	import Seo from '#lib/ui/Seo.svelte';
	import { currentSeason, SEASONS, seasonLabel, type Season } from '#lib/domain/season.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const label = $derived(seasonLabel(data));
	const now = currentSeason(new Date());
	const isNow = $derived(data.season === now.season && data.year === now.year);
	const lastYear = now.year + 1;
	const years = Array.from({ length: lastYear - 1980 + 1 }, (_, i) => lastYear - i);

	const href = (season: Season, year: number, page = 1) =>
		`/seasonal?season=${season}&year=${year}${page > 1 ? `&page=${page}` : ''}`;

	function step(by: -1 | 1): { season: Season; year: number } | null {
		const i = SEASONS.indexOf(data.season) + by;
		const year = data.year + (i < 0 ? -1 : i > 3 ? 1 : 0);
		if (year < 1980 || year > lastYear) return null;
		return { season: SEASONS[(i + 4) % 4]!, year };
	}
	const prev = $derived(step(-1));
	const next = $derived(step(1));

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

<Seo
	title="{label} anime"
	description="Every TV anime airing in {label}, with scores, episode counts and genres."
/>

<div class="wrap grid gap-block pt-8 pb-page md:pt-12">
	<header class="grid gap-group">
		<div class="flex flex-wrap items-end gap-x-6 gap-y-3">
			<div class="min-w-0">
				<p class="eyebrow mb-item">{isNow ? 'Airing now' : 'Seasonal'}</p>
				<h1 class="font-display text-display font-bold">{label}</h1>
			</div>
			<div class="ml-auto flex items-center gap-1">
				{#if prev}
					<a class="icon-btn" href={href(prev.season, prev.year)} aria-label="Previous season, {seasonLabel(prev)}"
						><CaretLeftIcon aria-hidden="true" /></a
					>
				{/if}
				{#if next}
					<a class="icon-btn" href={href(next.season, next.year)} aria-label="Next season, {seasonLabel(next)}"
						><CaretRightIcon aria-hidden="true" /></a
					>
				{/if}
			</div>
		</div>

		<div class="flex flex-wrap items-center gap-3">
			<nav
				class="inline-flex rounded-full bg-surface-2 p-0.5 shadow-[inset_0_0_0_1px_var(--color-line)]"
				aria-label="Season"
			>
				{#each SEASONS as s (s)}
					<a
						href={href(s, data.year)}
						aria-current={s === data.season ? 'page' : undefined}
						class="inline-flex h-10 items-center rounded-full px-3 text-label font-semibold text-ink-2 transition-colors duration-(--duration-fast) hover:text-ink aria-[current=page]:bg-surface-3 aria-[current=page]:text-ink pointer-coarse:h-11 sm:px-4"
						>{s[0]}{s.slice(1).toLowerCase()}</a
					>
				{/each}
			</nav>
			<label class="relative">
				<span class="sr-only">Year</span>
				<select
					class="select num"
					value={data.year}
					onchange={(e) => goto(href(data.season, Number(e.currentTarget.value)))}
				>
					{#each years as y (y)}<option value={y}>{y}</option>{/each}
				</select>
				<CaretDownIcon
					class="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink-3"
					aria-hidden="true"
				/>
			</label>
			{#if !isNow}
				<a href={href(now.season, now.year)} class="see-all">Back to {seasonLabel(now)}</a>
			{/if}
		</div>
	</header>

	{#if data.failed}
		<Notice title="This season didn't load" body="The anime list isn't responding. This is usually brief." alert>
			{#snippet action()}
				<button
					type="button"
					class="see-all inline-flex items-center gap-2 bg-surface-2"
					disabled={retrying}
					onclick={retry}
					><ArrowClockwiseIcon aria-hidden="true" class={retrying ? 'animate-spin' : ''} />{retrying
						? 'Checking'
						: 'Try again'}</button
				>
			{/snippet}
		</Notice>
	{:else if data.items.length === 0}
		<Notice
			title="Nothing listed for {label} yet"
			body={data.page > 1 ? 'That was the last page.' : 'Shows are added as studios announce them.'}
		/>
	{:else}
		<ul
			class="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7"
		>
			{#each data.items as anime, i (anime.id)}
				<li><PosterCard {anime} eager={i < 6} /></li>
			{/each}
		</ul>
		<PageLinks page={data.page} hasNext={data.hasNextPage} href={(p) => href(data.season, data.year, p)} />
	{/if}
</div>
