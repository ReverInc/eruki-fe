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
			<h2
				class="text-[13px] font-bold uppercase tracking-[0.04em] text-[var(--color-text-secondary)]"
			>
				Continue watching
			</h2>
			<div
				class="flex flex-col items-start gap-3 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] px-5 py-5 sm:flex-row sm:items-center sm:justify-between"
				style="border: var(--border-hairline);"
			>
				<div class="flex flex-col gap-1">
					<p class="text-sm font-semibold text-[var(--color-text-primary)]">
						Pick up where you left off
					</p>
					<p class="text-[13px] text-[var(--color-text-muted)]">
						Sign in to carry your progress between devices. History already works on this device.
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
		</section>
	{/if}
{:else if entries.length > 0 || loading}
	<section class="flex flex-col gap-3">
		<div class="flex items-center justify-between">
			<h2
				class="text-[13px] font-bold uppercase tracking-[0.04em] text-[var(--color-text-secondary)]"
			>
				Continue watching
			</h2>
			<a href="/history" class="text-sm text-[var(--color-accent)] hover:underline">View all</a>
		</div>
		{#if entries.length > 0}
			<div class="flex snap-x gap-3 overflow-x-auto pb-1">
				{#each entries as entry (entry.animeId)}
					<div class="w-[248px] shrink-0 snap-start">
						<ContinueCard {entry} onremove={handleRemove} />
					</div>
				{/each}
			</div>
		{/if}
	</section>
{/if}
