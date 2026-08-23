<script lang="ts">
	import { loadContinueWatching } from '$lib/features/history/history-service';
	import { openAuthModal, session } from '$lib/features/auth/session.svelte';
	import ContinueCard from '$lib/ui/ContinueCard.svelte';
	import type { HistoryEntry } from '$lib/domain/progress';

	// Server-backed, so continue-watching follows the user across devices. An
	// anonymous visitor gets an explicit sign-in prompt rather than a section
	// that silently is not there.
	let entries = $state<HistoryEntry[]>([]);
	let loading = $state(false);

	$effect(() => {
		if (!session.user) {
			entries = [];
			return;
		}
		let cancelled = false;
		loading = true;
		loadContinueWatching()
			.then((rows) => {
				if (!cancelled) entries = rows;
			})
			.catch(() => {
				if (!cancelled) entries = [];
			})
			.finally(() => {
				if (!cancelled) loading = false;
			});
		return () => {
			cancelled = true;
		};
	});

	function handleRemove(animeId: number): void {
		entries = entries.filter((e) => e.animeId !== animeId);
	}
</script>

{#if !session.user}
	{#if !session.loading}
		<section class="flex flex-col gap-3">
			<h2 class="text-[15px] font-bold text-[var(--color-text-primary)]">Continue watching</h2>
			<div
				class="flex flex-col items-start gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
				style="border: var(--border-hairline);"
			>
				<p class="text-sm text-[var(--color-text-secondary)]">
					Sign in to pick up where you left off, on any device.
				</p>
				<button
					type="button"
					class="rounded-[var(--radius-sm)] bg-[var(--color-accent)] px-3 py-1.5 text-xs font-semibold text-[var(--color-on-accent)] transition hover:opacity-90"
					onclick={openAuthModal}
				>
					Sign in
				</button>
			</div>
		</section>
	{/if}
{:else if entries.length > 0 || loading}
	<section class="flex flex-col gap-3">
		<div class="flex items-center justify-between">
			<h2 class="text-[15px] font-bold text-[var(--color-text-primary)]">Continue watching</h2>
			<a href="/history" class="text-sm text-[var(--color-accent)] hover:underline">View all</a>
		</div>
		{#if entries.length > 0}
			<div class="flex snap-x gap-3 overflow-x-auto pb-1">
				{#each entries as entry (entry.animeId)}
					<ContinueCard {entry} onremove={handleRemove} />
				{/each}
			</div>
		{/if}
	</section>
{/if}
