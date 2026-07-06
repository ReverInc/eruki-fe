<script lang="ts">
	import { XIcon } from 'phosphor-svelte';
	import { slugify } from '$lib/domain/slug';
	import { progressFraction } from '$lib/domain/progress';
	import Chip from './Chip.svelte';
	import type { HistoryEntry } from '$lib/domain/progress';

	let { entry, onremove }: { entry: HistoryEntry; onremove?: (animeId: number) => void } = $props();

	let percent = $derived(
		entry.durationSec !== null && entry.durationSec > 0
			? Math.min(100, Math.max(0, (entry.progressSec / entry.durationSec) * 100))
			: 0
	);

	function handleRemove(event: MouseEvent): void {
		event.preventDefault();
		event.stopPropagation();
		onremove?.(entry.animeId);
	}
</script>

<a
	href="/watch/{entry.animeId}/{slugify(entry.title)}?ep={entry.episodeNumber}&cat={entry.category}"
	class="flex min-w-[240px] flex-col gap-2 snap-start"
>
	<div
		class="relative aspect-video w-full overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)]"
		style="border: var(--border-hairline);"
	>
		{#if entry.coverImage}
			<img
				src={entry.coverImage}
				alt={entry.title}
				loading="lazy"
				referrerpolicy="no-referrer"
				class="h-full w-full object-cover"
			/>
		{/if}
		<div class="absolute left-2 top-2 rounded-[var(--radius-sm)] bg-black/50 p-0.5">
			<Chip mono>EP {entry.episodeNumber}</Chip>
		</div>
		<button
			type="button"
			class="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/50 text-[var(--color-text-primary)] transition hover:bg-black/70"
			aria-label="Remove from history"
			onclick={handleRemove}
		>
			<XIcon size={14} />
		</button>
		<div class="absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-gradient-to-t from-black/70 to-transparent px-2 pb-1.5 pt-4">
			<div class="flex justify-end">
				<Chip mono>{progressFraction(entry.progressSec, entry.durationSec)}</Chip>
			</div>
			{#if entry.durationSec !== null}
				<div class="h-0.5 w-full overflow-hidden rounded-full bg-white/20">
					<div class="h-full bg-[var(--color-accent)]" style="width: {percent}%"></div>
				</div>
			{/if}
		</div>
	</div>
	<span class="line-clamp-1 text-[13px] text-[var(--color-text-primary)]">{entry.title}</span>
</a>
