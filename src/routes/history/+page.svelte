<script lang="ts">
	import { onMount } from 'svelte';
	import { checkSession, openAuthModal, session } from '$lib/features/auth/session.svelte';
	import { loadMergedHistory } from '$lib/features/history/history-service';
	import { removeLocalHistory } from '$lib/features/history/local-history';
	import { formatAbsolute } from '$lib/domain/airing';
	import { progressFraction, type HistoryEntry } from '$lib/domain/progress';
	import { slugify } from '$lib/domain/slug';
	import ContinueCard from '$lib/ui/ContinueCard.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Chip from '$lib/ui/Chip.svelte';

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

	function watchHref(entry: HistoryEntry): string {
		return `/watch/${entry.animeId}/${slugify(entry.title)}?ep=${entry.episodeNumber}&cat=${entry.category}`;
	}

	function watchedAtLabel(entry: HistoryEntry): string {
		return formatAbsolute(Math.floor(new Date(entry.watchedAt).getTime() / 1000));
	}
</script>

<svelte:head>
	<title>History · Eruki</title>
</svelte:head>

<div class="mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-4 py-6">
	<h1 class="text-2xl font-extrabold text-[var(--color-text-primary)]">History</h1>

	{#if !session.user}
		<div
			class="flex flex-col items-start gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
			style="border: var(--border-hairline);"
		>
			<p class="text-sm text-[var(--color-text-secondary)]">Sign in to sync your history across devices.</p>
			<button
				type="button"
				class="rounded-[var(--radius-sm)] bg-[var(--color-accent)] px-3 py-1.5 text-xs font-semibold text-[var(--color-on-accent)] transition hover:opacity-90"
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
				<div class="grid grid-cols-2 gap-4 md:grid-cols-4">
					{#each continuing as entry (entry.animeId)}
						<ContinueCard {entry} onremove={handleRemove} />
					{/each}
				</div>
			</div>
		{/if}

		{#if entries.length > 0}
			<div class="flex flex-col gap-3">
				<h2 class="text-[13px] font-bold uppercase text-[var(--color-text-secondary)]">History</h2>
				<div class="flex flex-col gap-1">
					{#each entries as entry (entry.animeId)}
						<a
							href={watchHref(entry)}
							class="flex items-center gap-3 rounded-[var(--radius-sm)] p-1.5 transition hover:bg-[var(--color-bg-elevated)]"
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
								<span class="line-clamp-1 text-[13px] text-[var(--color-text-primary)]">{entry.title}</span>
								<div class="flex items-center gap-1.5">
									<span class="text-[11px] text-[var(--color-text-muted)]">
										EP {entry.episodeNumber} · {entry.category === 'dub' ? 'Dub' : 'Sub'}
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
