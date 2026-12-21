<script lang="ts">
	import { XIcon } from 'phosphor-svelte';
	import Art from '#lib/ui/Art.svelte';
	import { displayTitle, timeLeft, watchHref, watchedShare } from '#lib/domain/progress.ts';
	import type { HistoryEntry } from '#lib/domain/progress.ts';

	/**
	 * Resumes an episode, or starts the next one once it has aired
	 * (`newEpisode`). History stores only the cover, so the 16:9 frame
	 * shows it as quiet art behind the tint rather than a crop of the poster.
	 */
	let {
		entry,
		tint = null,
		onremove
	}: {
		entry: HistoryEntry & { newEpisode?: boolean };
		/** coverColor when the page already has it; history doesn't store one. */
		tint?: string | null;
		onremove?: (animeId: number) => void;
	} = $props();

	const name = $derived(displayTitle(entry));
	const left = $derived(timeLeft(entry));
</script>

<div class="card group relative" style:--tint-raw={tint ?? undefined}>
	<a href={watchHref(entry)} class="block" aria-label="{entry.newEpisode ? 'Watch' : 'Continue'} {name}, {entry.newEpisode ? 'new ' : ''}episode {entry.episodeNumber}">
		<span class="art relative block overflow-hidden">
			<Art src={entry.coverImage} title={name} {tint} quiet class="aspect-video [&>img]:object-[50%_25%]" />
			<span class="progress absolute inset-x-0 bottom-0 rounded-none" style:--p={watchedShare(entry)}
				><span></span></span
			>
		</span>
		<p class="clamp-1 mt-3 pr-8 text-card text-ink">{name}</p>
		<p class="dot-sep num mt-1 text-label text-ink-3">
			<span>Ep {entry.episodeNumber}</span>{#if entry.newEpisode}<span class="font-semibold text-ink-2">New episode</span>{:else if left}<span>{left}</span>{/if}
		</p>
	</a>
	{#if onremove}
		<button
			type="button"
			class="remove icon-btn absolute top-2 right-2 bg-canvas/70 backdrop-blur-sm"
			aria-label="Remove {name} from Continue watching"
			onclick={() => onremove?.(entry.animeId)}
		>
			<XIcon size={16} aria-hidden="true" />
		</button>
	{/if}
</div>

<style>
	/* Shown on hover or focus with a mouse, always on touch (DESIGN.md). */
	@media (hover: hover) {
		.remove {
			opacity: 0;
		}
		.card:hover .remove,
		.remove:focus-visible {
			opacity: 1;
		}
	}
</style>
