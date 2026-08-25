<script lang="ts">
	import { onMount } from 'svelte';
	import { checkSession, openAuthModal, session } from '$lib/features/auth/session.svelte';
	import { loadMergedHistory } from '$lib/features/history/history-service';
	import { removeLocalHistory } from '$lib/features/history/local-history';
	import { formatAbsolute } from '$lib/domain/airing';
	import {
		displayTitle,
		progressFraction,
		watchHref,
		type HistoryEntry
	} from '$lib/domain/progress';
	import ContinueCard from '$lib/ui/ContinueCard.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Chip from '$lib/ui/Chip.svelte';
	import Seo from '$lib/ui/Seo.svelte';

	let entries: HistoryEntry[] = $state([]);
	let loaded = $state(false);

	const continuing = $derived(entries.filter((e) => !e.completed));

	onMount(async () => {
		await checkSession();
		loadMergedHistory().then((result) => {
			entries = result;
			loaded = true;
		});
	});

	function handleRemove(animeId: number): void {
		removeLocalHistory(animeId);
		entries = entries.filter((e) => e.animeId !== animeId);
	}

	function watchedAtLabel(entry: HistoryEntry): string {
		return formatAbsolute(Math.floor(new Date(entry.watchedAt).getTime() / 1000));
	}
</script>

<!-- Somebody's viewing history: never indexed. -->
<Seo title="History" description="The episodes you have watched." noindex />

<div class="mx-auto flex w-full max-w-[1760px] flex-col gap-6 px-4 py-6 lg:px-8">
	<h1 class="text-2xl font-extrabold text-[var(--color-text-primary)]">History</h1>

	{#if !session.user}
		<div
			class="flex flex-col items-start gap-3 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] px-5 py-5 sm:flex-row sm:items-center sm:justify-between"
			style="border: var(--border-hairline);"
		>
			<div class="flex flex-col gap-1">
				<p class="text-sm font-semibold text-[var(--color-text-primary)]">
					This history lives in this browser
				</p>
				<p class="text-[13px] text-[var(--color-text-muted)]">
					Sign in to carry it to your other devices. Nothing here is lost either way.
				</p>
			</div>
			<button
				type="button"
				class="shrink-0 rounded-[var(--radius-md)] bg-[var(--color-accent)] px-4 py-2 text-[13px] font-semibold text-[var(--color-on-accent)] transition-opacity duration-[var(--transition-fast)] hover:opacity-90"
				onclick={openAuthModal}
			>
				Sign in
			</button>
		</div>
	{/if}

	{#if loaded && entries.length === 0}
		<EmptyState message="Nothing watched yet." actionHref="/" actionLabel="Browse anime" />
	{:else}
		{#if continuing.length > 0}
			<div class="flex flex-col gap-3">
				<h2 class="text-[13px] font-bold uppercase text-[var(--color-text-secondary)]">Continue watching</h2>
				<div class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					{#each continuing as entry (entry.animeId)}
						<ContinueCard {entry} onremove={handleRemove} />
					{/each}
				</div>
			</div>
		{/if}

		{#if entries.length > 0}
			<div class="flex flex-col gap-3">
				<h2 class="text-[13px] font-bold uppercase text-[var(--color-text-secondary)]">History</h2>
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
								<span class="line-clamp-1 text-[13px] {entry.title ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-muted)] italic'}">{displayTitle(entry)}</span>
								<div class="flex items-center gap-1.5">
									<span class="font-mono text-[11px] text-[var(--color-text-muted)]">
										EP {entry.episodeNumber}
									</span>
									<span class="text-[11px] uppercase tracking-[0.06em] text-[var(--color-text-muted)]">
										{entry.category === 'dub' ? 'Dub' : 'Sub'}
									</span>
									<Chip mono>{entry.completed ? 'Done' : progressFraction(entry.progressSec, entry.durationSec)}</Chip>
								</div>
							</div>
							<span class="shrink-0 text-[11px] text-[var(--color-text-muted)]">{watchedAtLabel(entry)}</span>
						</a>
					{/each}
				</div>
			</div>
		{/if}
	{/if}
</div>
