<script lang="ts">
	import { untrack } from 'svelte';
	import { EyeIcon, EyeSlashIcon, GridFourIcon, MagnifyingGlassIcon, RowsIcon } from 'phosphor-svelte';
	import { autoView, episodeRanges, rangeForEpisode, type EpView } from '$lib/domain/episodes';
	import { getPref, setPref } from './prefs';
	import Chip from '$lib/ui/Chip.svelte';
	import type { EpisodeItem } from '$lib/api/schemas/anime';

	let {
		episodes,
		current,
		watchedUpTo,
		coverFallback,
		onselect
	}: {
		episodes: EpisodeItem[];
		current: number;
		watchedUpTo: { episodeNumber: number; completed: boolean } | null;
		coverFallback: string | null;
		onselect: (ep: number) => void;
	} = $props();

	let query = $state('');
	let spoilersOn = $state(getPref('pref:spoilers', 'on') === 'on');

	const storedView = getPref('pref:epview', 'auto');
	let view = $state<EpView>(
		storedView === 'rows' || storedView === 'grid' ? storedView : untrack(() => autoView(episodes))
	);

	let selectedRangeStart: number | null = $state(null);
	let failedThumbs: Set<number> = $state(new Set());
	let listEl: HTMLDivElement | undefined = $state();

	const maxEp = $derived(episodes.length ? Math.max(...episodes.map((e) => e.number)) : 0);
	const ranges = $derived(episodeRanges(maxEp));
	const showRanges = $derived(ranges.length > 1);
	const effectiveRange = $derived(
		(selectedRangeStart !== null ? ranges.find((r) => r.start === selectedRangeStart) : undefined) ??
			rangeForEpisode(ranges, current) ??
			ranges.at(0) ??
			null
	);

	const filtered = $derived(
		episodes.filter((ep) => {
			if (effectiveRange && (ep.number < effectiveRange.start || ep.number > effectiveRange.end)) {
				return false;
			}
			if (query) {
				const q = query.toLowerCase();
				if (!String(ep.number).includes(q) && !ep.title.toLowerCase().includes(q)) return false;
			}
			return true;
		})
	);

	function toggleSpoilers(): void {
		spoilersOn = !spoilersOn;
		setPref('pref:spoilers', spoilersOn ? 'on' : 'off');
	}

	function toggleView(): void {
		view = view === 'rows' ? 'grid' : 'rows';
		setPref('pref:epview', view);
	}

	function handleThumbError(ep: number): void {
		failedThumbs = new Set(failedThumbs).add(ep);
	}

	function thumbSrc(ep: EpisodeItem): string | null {
		if (ep.thumbnail && !failedThumbs.has(ep.number)) return ep.thumbnail;
		return coverFallback;
	}

	function isWatched(ep: number): boolean {
		if (!watchedUpTo) return false;
		return watchedUpTo.completed ? ep <= watchedUpTo.episodeNumber : ep < watchedUpTo.episodeNumber;
	}

	function rowClass(isCurrent: boolean): string {
		const base = 'flex items-center gap-2 rounded-[var(--radius-sm)] p-1.5 text-left transition hover:bg-[var(--color-bg-elevated)]';
		return isCurrent ? `${base} bg-[var(--color-accent-25)]` : base;
	}

	function tileClass(isCurrent: boolean, watched: boolean): string {
		const base = 'flex aspect-square items-center justify-center rounded-[var(--radius-sm)] font-mono text-xs font-semibold transition';
		if (isCurrent) return `${base} bg-[var(--color-accent-25)] text-[var(--color-accent)]`;
		if (watched) return `${base} bg-[var(--color-accent-10)] text-[var(--color-text-secondary)]`;
		return `${base} bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-highest)]`;
	}

	$effect(() => {
		// re-run on view switch so the current item is re-located in the new layout
		void view;
		void filtered;
		listEl?.querySelector('[data-current="true"]')?.scrollIntoView({ block: 'nearest' });
	});
</script>

<div
	class="flex flex-col gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-3"
	style="border: var(--border-hairline);"
>
	<div class="flex flex-wrap items-center justify-between gap-2">
		<h3 class="text-[13px] font-bold uppercase text-[var(--color-text-secondary)]">Episodes</h3>
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				class="flex h-6 w-6 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-text-muted)] transition hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)]"
				aria-pressed={spoilersOn}
				aria-label={spoilersOn ? 'Show spoilers' : 'Hide spoilers'}
				onclick={toggleSpoilers}
			>
				{#if spoilersOn}
					<EyeSlashIcon size={14} />
				{:else}
					<EyeIcon size={14} />
				{/if}
			</button>
			<button
				type="button"
				class="flex h-6 w-6 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-text-muted)] transition hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)]"
				aria-label={view === 'rows' ? 'Switch to grid view' : 'Switch to rows view'}
				onclick={toggleView}
			>
				{#if view === 'rows'}
					<GridFourIcon size={14} />
				{:else}
					<RowsIcon size={14} />
				{/if}
			</button>
		</div>
	</div>

	{#if showRanges}
		<select
			class="rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2 py-1 text-xs text-[var(--color-text-primary)]"
			style="border: var(--border-hairline);"
			value={effectiveRange?.start}
			onchange={(e) => (selectedRangeStart = Number(e.currentTarget.value))}
		>
			{#each ranges as r (r.start)}
				<option value={r.start}>{r.label}</option>
			{/each}
		</select>
	{/if}

	<div
		class="flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-bg-base)] px-2 py-1"
		style="border: var(--border-hairline);"
	>
		<MagnifyingGlassIcon size={12} class="shrink-0 text-[var(--color-text-muted)]" />
		<input
			type="text"
			bind:value={query}
			placeholder="Filter episodes&hellip;"
			class="w-full bg-transparent text-xs text-[var(--color-text-secondary)] outline-none placeholder:text-[var(--color-text-muted)]"
		/>
	</div>

	<div bind:this={listEl} class="max-h-[420px] overflow-y-auto">
		{#if filtered.length === 0}
			<p class="py-4 text-center text-xs text-[var(--color-text-muted)]">No matching episodes.</p>
		{:else if view === 'grid'}
			<div class="grid grid-cols-6 gap-1.5 sm:grid-cols-8">
				{#each filtered as ep (ep.number)}
					{@const isCurrent = ep.number === current}
					<button
						type="button"
						class={tileClass(isCurrent, isWatched(ep.number))}
						aria-label={`Episode ${ep.number}`}
						aria-current={isCurrent}
						data-current={isCurrent}
						onclick={() => onselect(ep.number)}
					>
						{ep.number}
					</button>
				{/each}
			</div>
		{:else}
			<div class="flex flex-col gap-1">
				{#each filtered as ep (ep.number)}
					{@const isCurrent = ep.number === current}
					{@const blurred = spoilersOn && ep.number > current}
					{@const label = `Episode ${ep.number}${ep.title ? ': ' + ep.title : ''}`}
					<button
						type="button"
						class={rowClass(isCurrent)}
						aria-label={label}
						aria-current={isCurrent}
						data-current={isCurrent}
						onclick={() => onselect(ep.number)}
					>
						<div class="relative h-10 w-16 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)]">
							{#if thumbSrc(ep)}
								<img
									src={thumbSrc(ep)}
									alt=""
									aria-hidden="true"
									loading="lazy"
									referrerpolicy="no-referrer"
									class="h-full w-full object-cover"
									class:blur-sm={blurred}
									onerror={() => handleThumbError(ep.number)}
								/>
							{/if}
						</div>
						<div class="flex min-w-0 flex-1 flex-col gap-0.5">
							<div class="flex items-center gap-1.5">
								<Chip mono>EP {ep.number}</Chip>
								{#if isCurrent}
									<span class="font-mono text-[10px] font-bold uppercase text-[var(--color-accent)]">
										Now playing
									</span>
								{/if}
							</div>
							<span
								class="line-clamp-1 text-[13px] text-[var(--color-text-primary)]"
								class:blur-sm={blurred}
								aria-hidden="true"
							>
								{ep.title || `Episode ${ep.number}`}
							</span>
							{#if ep.airdate}
								<span class="text-[11px] text-[var(--color-text-muted)]">{ep.airdate}</span>
							{/if}
						</div>
					</button>
				{/each}
			</div>
		{/if}
	</div>
</div>
