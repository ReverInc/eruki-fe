<script lang="ts">
	import { XIcon } from 'phosphor-svelte';
	import Art from '#lib/ui/Art.svelte';
	import { displayTitle, timeLeft, watchHref, watchedShare } from '#lib/domain/progress.ts';
	import type { ContinueEntry } from '#lib/domain/progress.ts';

	/**
	 * Resumes an episode, or starts the one that comes next (`cue`). A title
	 * with no banner shows its cover as quiet art behind the tint rather than a
	 * crop of the poster.
	 */
	let {
		entry,
		tint = null,
		onremove
	}: {
		entry: ContinueEntry;
		/** coverColor from the page, for a title the catalogue hasn't answered for yet. */
		tint?: string | null;
		onremove?: (entry: ContinueEntry) => void;
	} = $props();

	const name = $derived(displayTitle(entry));
	const left = $derived(timeLeft(entry));
	const color = $derived(entry.coverColor ?? tint);
</script>

<div class="card group relative" style:--tint-raw={color ?? undefined}>
	<a href={watchHref(entry)} class="block" aria-label="{entry.cue ? 'Watch' : 'Continue'} {name}, episode {entry.episodeNumber}{entry.cue ? `, ${entry.cue.toLowerCase()}` : ''}">
		<span class="art relative block overflow-hidden">
			<Art src={entry.bannerImage ?? entry.coverImage} title={name} tint={color} quiet class="aspect-video {entry.bannerImage ? '' : '[&>img]:object-[50%_25%]'}" />
			<span class="progress absolute inset-x-0 bottom-0 rounded-none" style:--p={watchedShare(entry)}
				><span></span></span
			>
		</span>
		<p class="clamp-1 mt-3 pr-8 text-card text-ink">{name}</p>
		<p class="dot-sep num mt-1 text-label text-ink-3">
			<span>Ep {entry.episodeNumber}</span>{#if entry.cue}<span class="font-semibold text-ink-2">{entry.cue}</span>{:else if left}<span>{left}</span>{/if}
		</p>
	</a>
	{#if onremove}
		<button
			type="button"
			class="remove icon-btn absolute top-2 right-2 bg-canvas/70 backdrop-blur-sm"
			aria-label="Remove {name} from Continue watching"
			onclick={() => onremove?.(entry)}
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
