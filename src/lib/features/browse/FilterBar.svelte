<script lang="ts">
	import { SEASONS, type Season } from '$lib/domain/season';

	interface FilterChange {
		sort?: string;
		season?: string;
		year?: number;
	}

	/**
	 * Which controls do anything depends on the route that serves the current
	 * mode: `/api/anime/search` honours sort, `/api/anime/seasonal` honours
	 * season and year, and neither honours the other's. A control the active
	 * route would discard is disabled rather than left looking live.
	 *
	 * `status` is gone entirely - no route accepts it. `format` is gone too: the
	 * platform serves `format: TV` only and answers 400 for anything else, so
	 * the control had exactly one setting that was not an error.
	 */
	let {
		sort,
		season,
		year,
		mode,
		onchange
	}: {
		sort: string;
		season?: string;
		year?: number;
		mode: 'search' | 'browse';
		onchange: (partial: FilterChange) => void;
	} = $props();

	const ANY = '';

	const searchOnly = $derived(mode !== 'search');
	const browseOnly = $derived(mode !== 'browse');

	const SORT_OPTIONS = [
		{ value: 'POPULARITY_DESC', label: 'Popularity' },
		{ value: 'SCORE_DESC', label: 'Top rated' },
		{ value: 'START_DATE_DESC', label: 'Newest' }
	];

	const SEASON_LABELS: Record<Season, string> = {
		WINTER: 'Winter',
		SPRING: 'Spring',
		SUMMER: 'Summer',
		FALL: 'Fall'
	};

	const SEASON_OPTIONS = SEASONS.map((value) => ({ value, label: SEASON_LABELS[value] }));

	const currentYear = new Date().getFullYear();
	const YEAR_OPTIONS = Array.from({ length: currentYear + 1 - 1980 + 1 }, (_, i) => currentYear + 1 - i);

	function handleSort(event: Event): void {
		onchange({ sort: (event.currentTarget as HTMLSelectElement).value });
	}

	function handleSeason(event: Event): void {
		const value = (event.currentTarget as HTMLSelectElement).value;
		onchange({ season: value === ANY ? undefined : value });
	}

	function handleYear(event: Event): void {
		const value = (event.currentTarget as HTMLSelectElement).value;
		onchange({ year: value === ANY ? undefined : Number(value) });
	}

	const selectClass =
		'rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2 py-1.5 text-[13px] text-[var(--color-text-primary)] transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-highest)] focus:ring-1 focus:ring-[rgba(245,247,250,0.45)] disabled:opacity-50 disabled:hover:bg-[var(--color-bg-elevated)]';
</script>

<div class="flex flex-col gap-2">
	<div class="flex flex-wrap gap-3">
		<label class="flex flex-col gap-1 text-xs text-[var(--color-text-muted)]">
			Sort
			<select
				class={selectClass}
				value={sort}
				disabled={searchOnly}
				onchange={handleSort}
			>
				{#each SORT_OPTIONS as opt (opt.value)}
					<option value={opt.value}>{opt.label}</option>
				{/each}
			</select>
		</label>

		<label class="flex flex-col gap-1 text-xs text-[var(--color-text-muted)]">
			Season
			<select
				class={selectClass}
				value={season ?? ANY}
				disabled={browseOnly}
				onchange={handleSeason}
			>
				<option value={ANY}>Any</option>
				{#each SEASON_OPTIONS as opt (opt.value)}
					<option value={opt.value}>{opt.label}</option>
				{/each}
			</select>
		</label>

		<label class="flex flex-col gap-1 text-xs text-[var(--color-text-muted)]">
			Year
			<select
				class={selectClass}
				value={year ?? ANY}
				disabled={browseOnly}
				onchange={handleYear}
			>
				<option value={ANY}>Any</option>
				{#each YEAR_OPTIONS as opt (opt)}
					<option value={opt}>{opt}</option>
				{/each}
			</select>
		</label>
	</div>

	{#if mode === 'search'}
		<p class="text-xs text-[var(--color-text-muted)]">
			Season and year apply when the search box is empty.
		</p>
	{:else}
		<p class="text-xs text-[var(--color-text-muted)]">
			Sort and format apply to a search. Set both season and year to browse a season.
		</p>
	{/if}
</div>
