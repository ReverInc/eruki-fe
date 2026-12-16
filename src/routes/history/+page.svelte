<script lang="ts">
	import { onMount } from 'svelte';
	import {
		clearLocalHistory,
		readLocalHistory,
		removeLocalHistory
	} from '#lib/features/history/local-history.ts';
	import { formatAbsolute } from '#lib/domain/airing.ts';
	import {
		displayTitle,
		progressFraction,
		watchHref,
		type HistoryEntry
	} from '#lib/domain/progress.ts';
	import ContinueCard from '#lib/ui/ContinueCard.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import Chip from '#lib/ui/Chip.svelte';
	import Seo from '#lib/ui/Seo.svelte';

	let entries: HistoryEntry[] = $state([]);
	let loaded = $state(false);

	const continuing = $derived(entries.filter((e) => !e.completed));

	onMount(() => {
		entries = readLocalHistory();
		loaded = true;
	});

	function handleRemove(animeId: number): void {
		removeLocalHistory(animeId);
		entries = entries.filter((e) => e.animeId !== animeId);
	}

	function handleExport(): void {
		const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = 'eruki-history.json';
		link.click();
		// Revoking in the same tick can cancel the download in some browsers.
		setTimeout(() => URL.revokeObjectURL(url));
	}

	function handleClear(): void {
		if (!window.confirm('Clear your watch history from this browser? This cannot be undone.')) return;
		clearLocalHistory();
		entries = [];
	}

	const dataButton =
		'h-9 shrink-0 rounded-[var(--radius-md)] px-3 text-sm font-semibold text-[var(--color-text-secondary)] transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)]';

	function watchedAtLabel(entry: HistoryEntry): string {
		return formatAbsolute(Math.floor(new Date(entry.watchedAt).getTime() / 1000));
	}
</script>

<!-- Somebody's viewing history: never indexed. -->
<Seo title="History" description="The episodes you have watched." noindex />

<div class="mx-auto flex w-full max-w-[1760px] flex-col gap-6 px-4 py-6 lg:px-8">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div class="flex flex-col gap-1">
			<h1 class="text-2xl font-bold text-[var(--color-text-primary)]">History</h1>
			<p class="text-sm text-[var(--color-text-muted)]">
				Stored in this browser only. Export it to keep a copy.
			</p>
		</div>
		{#if entries.length > 0}
			<div class="flex items-center gap-2">
				<button type="button" class={dataButton} style="border: var(--border-hairline);" onclick={handleExport}>
					Export
				</button>
				<button type="button" class={dataButton} style="border: var(--border-hairline);" onclick={handleClear}>
					Clear history
				</button>
			</div>
		{/if}
	</div>

	{#if loaded && entries.length === 0}
		<EmptyState message="Nothing watched yet." actionHref="/" actionLabel="Browse anime" />
	{:else}
		{#if continuing.length > 0}
			<div class="flex flex-col gap-3">
				<h2 class="text-sm font-semibold text-[var(--color-text-secondary)]">Continue watching</h2>
				<div class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					{#each continuing as entry (entry.animeId)}
						<ContinueCard {entry} onremove={handleRemove} />
					{/each}
				</div>
			</div>
		{/if}

		{#if entries.length > 0}
			<div class="flex flex-col gap-3">
				<h2 class="text-sm font-semibold text-[var(--color-text-secondary)]">History</h2>
				<div
					class="flex flex-col divide-y divide-[rgba(245,247,250,0.08)] rounded-[var(--radius-md)] bg-[var(--color-bg-surface)]"
					style="border: var(--border-hairline);"
				>
					{#each entries as entry (entry.animeId)}
						<a
							href={watchHref(entry)}
							class="flex items-center gap-3 px-3 py-2 transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-elevated)]"
						>
							<div class="h-14 w-10 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)]">
								{#if entry.coverImage}
									<img
										src={entry.coverImage}
										alt=""
										aria-hidden="true"
										loading="lazy"
										referrerpolicy="no-referrer"
										class="h-full w-full object-cover"
									/>
								{/if}
							</div>
							<div class="flex min-w-0 flex-1 flex-col gap-0.5">
								<span class="line-clamp-1 text-sm {entry.title ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-muted)] italic'}">{displayTitle(entry)}</span>
								<div class="flex items-center gap-1.5">
									<span class="font-mono text-xs text-[var(--color-text-muted)]">
										EP {entry.episodeNumber}
									</span>
									<span class="text-xs text-[var(--color-text-muted)]">
										{entry.category === 'dub' ? 'Dub' : 'Sub'}
									</span>
									<Chip mono>{entry.completed ? 'Done' : progressFraction(entry.progressSec, entry.durationSec)}</Chip>
								</div>
							</div>
							<span class="shrink-0 text-xs text-[var(--color-text-muted)]">{watchedAtLabel(entry)}</span>
						</a>
					{/each}
				</div>
			</div>
		{/if}
	{/if}
</div>
