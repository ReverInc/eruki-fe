<script lang="ts">
	import type { Snippet } from 'svelte';
	import Art from '#lib/ui/Art.svelte';

	/** A 2:3 poster with its name and a line of meta under the art. */
	let {
		href,
		title,
		src,
		tint = null,
		eager = false,
		meta
	}: {
		href: string;
		title: string;
		src: string | null | undefined;
		tint?: string | null;
		eager?: boolean;
		meta?: Snippet;
	} = $props();
</script>

<a {href} class="card group block" style:--tint-raw={tint ?? undefined}>
	<Art {src} {title} {tint} {eager} class="art aspect-[2/3]" />
	<p class="clamp-2 mt-3 text-[15px] leading-snug font-semibold text-ink">{title}</p>
	{#if meta}<p class="dot-sep num clamp-1 mt-1 text-label text-ink-3">{@render meta()}</p>{/if}
</a>
