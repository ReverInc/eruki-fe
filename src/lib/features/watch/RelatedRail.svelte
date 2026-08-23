<script lang="ts">
	import { humanizeFormat, humanizeRelation } from '$lib/domain/status';
	import { slugify } from '$lib/domain/slug';
	import type { Relation } from '$lib/api/schemas/anime';

	// Callers filter to playable formats before passing these in - a relation can
	// be a manga, whose id belongs to a different id space.
	let { relations, currentId }: { relations: Relation[]; currentId: number } = $props();
</script>

{#if relations.length > 0}
	<div
		class="flex flex-col gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-3"
		style="border: var(--border-hairline);"
	>
		<h3 class="text-[13px] font-bold uppercase text-[var(--color-text-secondary)]">Related</h3>
		<div class="flex flex-col gap-2">
			{#each relations as item (item.id)}
				{@const meta = [humanizeRelation(item.relationType), humanizeFormat(item.format)].filter(Boolean).join(' · ')}
				{#if item.id === currentId}
					<div class="flex items-center gap-2 rounded-[var(--radius-sm)] p-1">
						<div
							class="h-14 w-10 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)]"
						>
							{#if item.coverImage}
								<img
									src={item.coverImage}
									alt={item.title}
									loading="lazy"
									referrerpolicy="no-referrer"
									class="h-full w-full object-cover"
								/>
							{/if}
						</div>
						<div class="flex min-w-0 flex-1 flex-col gap-0.5">
							<span class="line-clamp-1 text-[13px] font-semibold text-[var(--color-text-primary)]">
								{item.title}
							</span>
							{#if meta}
								<span class="text-[11px] text-[var(--color-text-muted)]">{meta}</span>
							{/if}
						</div>
						<span
							class="shrink-0 rounded-[var(--radius-sm)] bg-[var(--color-accent-10)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--color-accent)]"
						>
							Watching
						</span>
					</div>
				{:else}
					<a
						href="/watch/{item.id}/{slugify(item.title)}"
						class="flex items-center gap-2 rounded-[var(--radius-sm)] p-1 transition hover:bg-[var(--color-bg-elevated)]"
					>
						<div
							class="h-14 w-10 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)]"
						>
							{#if item.coverImage}
								<img
									src={item.coverImage}
									alt={item.title}
									loading="lazy"
									referrerpolicy="no-referrer"
									class="h-full w-full object-cover"
								/>
							{/if}
						</div>
						<div class="flex min-w-0 flex-1 flex-col gap-0.5">
							<span class="line-clamp-1 text-[13px] font-semibold text-[var(--color-text-primary)]">
								{item.title}
							</span>
							{#if meta}
								<span class="text-[11px] text-[var(--color-text-muted)]">{meta}</span>
							{/if}
						</div>
					</a>
				{/if}
			{/each}
		</div>
	</div>
{/if}
