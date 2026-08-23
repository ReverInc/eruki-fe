<script lang="ts">
	import { slugify } from '$lib/domain/slug';
	import Chip from '$lib/ui/Chip.svelte';
	import type { Recommendation } from '$lib/api/schemas/anime';

	// Real per-anime recommendations now arrive with the detail payload; this
	// used to be faked by re-fetching trending and dropping the current id.
	// The caller filters out the current anime, so its guard and this render
	// cannot disagree about whether there is anything to show.
	let { recommendations }: { recommendations: Recommendation[] } = $props();

	let visible = $state(6);

	const items = $derived(recommendations);
</script>

{#if items.length > 0}
	<div
		class="flex flex-col gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-3"
		style="border: var(--border-hairline);"
	>
		<h3 class="text-[13px] font-bold uppercase text-[var(--color-text-secondary)]">
			You might also like
		</h3>
		<div class="flex flex-col gap-2">
			{#each items.slice(0, visible) as item (item.id)}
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
					</div>
					{#if item.meanScore !== null}
						<Chip mono>★ {item.meanScore}</Chip>
					{/if}
				</a>
			{/each}
		</div>
		{#if visible < items.length}
			<button
				type="button"
				class="rounded-[var(--radius-md)] py-1.5 text-[11px] uppercase tracking-wide text-[var(--color-text-muted)] transition hover:bg-[var(--color-bg-elevated)]"
				style="border: 1px dashed rgba(245, 247, 250, 0.14);"
				onclick={() => (visible = items.length)}
			>
				Load more
			</button>
		{/if}
	</div>
{/if}
