<script lang="ts">
	import { XIcon } from 'phosphor-svelte';
	import { displayTitle, progressFraction, watchHref } from '$lib/domain/progress';
	import type { HistoryEntry } from '$lib/domain/progress';

	/**
	 * A panel, not a thumbnail card. The only image available is the series
	 * cover - the contract carries no per-episode still - and forcing a 2:3
	 * cover into a 16:9 frame cropped straight through the artwork on every
	 * row. Keeping the cover at its own ratio and putting the metadata on a
	 * solid panel beside it removes both the crop and the question of whether a
	 * label is readable over a bright image.
	 */
	let { entry, onremove }: { entry: HistoryEntry; onremove?: (animeId: number) => void } = $props();

	const percent = $derived(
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
	href={watchHref(entry)}
	class="group relative flex w-full items-center gap-3 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-2 transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-elevated)]"
	style="border: var(--border-hairline);"
>
	<div
		class="h-[72px] w-[52px] shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)]"
	>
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

	<div class="flex min-w-0 flex-1 flex-col gap-1">
		<span
			class="line-clamp-2 pr-5 text-[13px] font-semibold leading-tight {entry.title
				? 'text-[var(--color-text-primary)]'
				: 'italic text-[var(--color-text-muted)]'}"
		>
			{displayTitle(entry)}
		</span>
		<span class="font-mono text-[11px] text-[var(--color-accent)]">EP {entry.episodeNumber}</span>
		<div class="flex flex-col gap-1">
			<span class="font-mono text-[11px] text-[var(--color-text-muted)]">
				{progressFraction(entry.progressSec, entry.durationSec)}
			</span>
			{#if entry.durationSec !== null}
				<div class="h-0.5 w-full overflow-hidden rounded-full bg-[rgba(245,247,250,0.08)]">
					<div class="h-full bg-[var(--color-accent)]" style="width: {percent}%"></div>
				</div>
			{/if}
		</div>
	</div>

	{#if onremove}
		<button
			type="button"
			class="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-text-muted)] transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-highest)] hover:text-[var(--color-text-primary)]"
			aria-label="Remove {displayTitle(entry)} from history"
			onclick={handleRemove}
		>
			<XIcon size={13} />
		</button>
	{/if}
</a>
