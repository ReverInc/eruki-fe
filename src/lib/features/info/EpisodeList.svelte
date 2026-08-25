<script lang="ts">
	import { ListBulletsIcon, SquaresFourIcon } from 'phosphor-svelte';
	import { airedDate, episodeRanges, type EpView } from '$lib/domain/episodes';
	import { slugify } from '$lib/domain/slug';
	import { getPref, setPref } from '$lib/features/watch/prefs';
	import type { Episode } from '$lib/api/schemas/anime';

	/**
	 * The contract carries no per-episode thumbnail - `EpisodeSchema` is
	 * `{number, title, titleJapanese, aired, filler, recap, score}` - so this is
	 * a text list by necessity, not by preference. The previous version put the
	 * series cover into a 16:9 box on every row, which rendered a long series as
	 * a dozen identical centre-cropped slices of one portrait image.
	 */
	let {
		episodes,
		animeId,
		title,
		watchedUpTo = null
	}: {
		episodes: Episode[];
		animeId: number;
		title: string;
		/** Highest episode number known watched on this device, if any. */
		watchedUpTo?: number | null;
	} = $props();

	const slug = $derived(slugify(title));
	const ranges = $derived(episodeRanges(episodes.length));
	const hasRanges = $derived(ranges.length > 1);

	let view = $state<EpView>('rows');
	let rangeIndex = $state(0);
	let filter = $state('');
	let initialised = false;

	/**
	 * Rows are the default here, even when Jikan supplied no titles. A bare
	 * number grid is the densest possible way to say nothing, and it hides the
	 * episodes that DO carry a title, an air date or a score - `source: 'mixed'`
	 * is common, where one row is real and the rest are placeholders. The grid
	 * stays as an opt-in for very long runs, and as a remembered preference.
	 */
	$effect(() => {
		void animeId;
		if (initialised) return;
		initialised = true;
		const stored = getPref('pref:epview', '');
		view = stored === 'rows' || stored === 'grid' ? stored : 'rows';
		rangeIndex = 0;
	});

	const activeRange = $derived(ranges[rangeIndex] ?? ranges[0] ?? null);

	const visible = $derived.by(() => {
		const term = filter.trim().toLowerCase();
		let rows = episodes;
		if (activeRange && hasRanges && term === '') {
			rows = rows.filter((ep) => ep.number >= activeRange.start && ep.number <= activeRange.end);
		}
		if (term !== '') {
			rows = rows.filter(
				(ep) => String(ep.number) === term || (ep.title ?? '').toLowerCase().includes(term)
			);
		}
		return rows;
	});

	function toggleView(): void {
		view = view === 'rows' ? 'grid' : 'rows';
		setPref('pref:epview', view);
	}

	function isWatched(n: number): boolean {
		return watchedUpTo !== null && n <= watchedUpTo;
	}

	function href(n: number): string {
		return `/watch/${animeId}/${slug}?ep=${n}`;
	}

	const controlClass =
		'flex h-8 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2 text-xs text-[var(--color-text-secondary)] transition-colors duration-[var(--transition-fast)] hover:text-[var(--color-text-primary)] focus:ring-1 focus:ring-[rgba(245,247,250,0.45)]';
</script>

<div class="flex flex-col gap-3">
	<div class="flex flex-wrap items-center gap-2">
		{#if hasRanges}
			<label class="sr-only" for="episode-range">Episode range</label>
			<select id="episode-range" class={controlClass} bind:value={rangeIndex}>
				{#each ranges as range, i (range.label)}
					<option value={i}>{range.label}</option>
				{/each}
			</select>
		{/if}

		<div
			class="flex h-8 min-w-0 max-w-[320px] flex-1 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2 transition-colors duration-[var(--transition-fast)] focus-within:bg-[var(--color-bg-highest)] focus-within:ring-1 focus-within:ring-[rgba(245,247,250,0.45)]"
		>
			<input
				bind:value={filter}
				type="text"
				placeholder="Filter episodes"
				aria-label="Filter episodes"
				class="w-full min-w-0 bg-transparent text-xs text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)]"
			/>
		</div>

		<button
			type="button"
			class={controlClass}
			aria-label={view === 'rows' ? 'Switch to number grid' : 'Switch to list'}
			onclick={toggleView}
		>
			{#if view === 'rows'}
				<SquaresFourIcon size={14} />
			{:else}
				<ListBulletsIcon size={14} />
			{/if}
		</button>
	</div>

	{#if visible.length === 0}
		<p class="py-6 text-center text-sm text-[var(--color-text-muted)]">
			{filter.trim() ? 'No episodes match this filter.' : 'No episodes have aired yet.'}
		</p>
	{:else if view === 'grid'}
		<div class="grid max-h-[400px] grid-cols-6 gap-1.5 overflow-y-auto sm:grid-cols-10 lg:grid-cols-12">
			{#each visible as ep (ep.number)}
				<a
					href={href(ep.number)}
					title={ep.title ?? `Episode ${ep.number}`}
					class="flex aspect-square items-center justify-center rounded-[var(--radius-sm)] font-mono text-xs font-semibold transition-colors duration-[var(--transition-fast)] {isWatched(
						ep.number
					)
						? 'bg-[var(--color-accent-10)] text-[var(--color-text-secondary)]'
						: 'bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-highest)]'}"
				>
					{ep.number}
				</a>
			{/each}
		</div>
	{:else}
		<ul class="flex max-h-[560px] flex-col gap-0.5 overflow-y-auto">
			{#each visible as ep (ep.number)}
				<li>
					<a
						href={href(ep.number)}
						class="flex items-center gap-3 rounded-[var(--radius-sm)] px-2 py-2 transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-elevated)] {isWatched(
							ep.number
						)
							? 'bg-[var(--color-accent-10)]'
							: ''}"
					>
						<span class="w-10 shrink-0 font-mono text-[11px] text-[var(--color-text-muted)]">
							EP {ep.number}
						</span>
						<span class="flex min-w-0 flex-1 flex-col gap-0.5">
							<!-- A placeholder row names itself; "Untitled" states the gap a
							     second time when the muted weight already says it. -->
							<span
								class="line-clamp-1 text-[13px] {ep.title
									? 'text-[var(--color-text-primary)]'
									: 'text-[var(--color-text-muted)]'}"
							>
								{ep.title ?? `Episode ${ep.number}`}
							</span>
							{#if ep.titleJapanese && ep.titleJapanese !== ep.title}
								<span class="line-clamp-1 text-[11px] text-[var(--color-text-muted)]">
									{ep.titleJapanese}
								</span>
							{/if}
						</span>
						{#if ep.score !== null}
							<span class="shrink-0 font-mono text-[11px] text-[var(--color-text-muted)]">
								★ {ep.score}
							</span>
						{/if}
						<!-- Tri-state: only an explicit `true` says anything. `false` means
						     "Jikan did not say filler" and `null` means it never described
						     the episode at all - neither earns a chip. -->
						{#if ep.filler === true}
							<span
								class="shrink-0 rounded-[var(--radius-sm)] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.06em] text-[var(--color-status-upcoming)]"
								style="background: rgba(232,180,91,0.12);"
							>
								Filler
							</span>
						{:else if ep.recap === true}
							<span
								class="shrink-0 rounded-[var(--radius-sm)] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.06em] text-[var(--color-status-finished)]"
								style="background: rgba(91,168,232,0.12);"
							>
								Recap
							</span>
						{/if}
						{#if airedDate(ep.aired)}
							<span class="hidden shrink-0 font-mono text-[11px] text-[var(--color-text-muted)] sm:block">
								{airedDate(ep.aired)}
							</span>
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</div>
