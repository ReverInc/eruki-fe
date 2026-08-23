<script lang="ts">
	import { slugify } from '$lib/domain/slug';
	import Chip from '$lib/ui/Chip.svelte';
	import type { Episode } from '$lib/api/schemas/anime';

	// The contract carries no per-episode thumbnail, so every tile falls back to
	// the series cover rather than showing an empty box.
	let {
		episodes,
		animeId,
		title,
		coverFallback
	}: { episodes: Episode[]; animeId: number; title: string; coverFallback: string | null } =
		$props();

	const slug = $derived(slugify(title));
	const preview = $derived(episodes.slice(0, 12));
</script>

{#if episodes.length > 0}
	<div
		class="flex flex-col gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-3"
		style="border: var(--border-hairline);"
	>
		<div class="flex items-center justify-between gap-2">
			<h3 class="text-[13px] font-bold uppercase text-[var(--color-text-secondary)]">Episodes</h3>
			<Chip mono>{episodes.length}</Chip>
		</div>
		<div class="grid grid-cols-2 gap-2 md:grid-cols-3">
			{#each preview as ep (ep.number)}
				<a
					href="/watch/{animeId}/{slug}?ep={ep.number}"
					class="flex flex-col gap-1 rounded-[var(--radius-sm)] p-1 transition hover:bg-[var(--color-bg-elevated)]"
				>
					<div
						class="relative aspect-video w-full overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)]"
					>
						{#if coverFallback}
							<img
								src={coverFallback}
								alt=""
								aria-hidden="true"
								loading="lazy"
								referrerpolicy="no-referrer"
								class="h-full w-full object-cover"
							/>
						{/if}
						<span class="absolute bottom-1 left-1">
							<Chip mono>EP {ep.number}</Chip>
						</span>
					</div>
					<span class="line-clamp-1 text-xs text-[var(--color-text-secondary)]">
						{ep.title || `Episode ${ep.number}`}
					</span>
				</a>
			{/each}
		</div>
		<a
			href="/watch/{animeId}/{slug}"
			class="rounded-[var(--radius-md)] py-1.5 text-center text-[11px] uppercase tracking-wide text-[var(--color-text-muted)] transition hover:bg-[var(--color-bg-elevated)]"
			style="border: 1px dashed rgba(245, 247, 250, 0.14);"
		>
			All {episodes.length} episodes
		</a>
	</div>
{/if}
