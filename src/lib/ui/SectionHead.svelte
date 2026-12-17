<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		id,
		title,
		eyebrow,
		note,
		aside
	}: { id: string; title: string; eyebrow?: string; note?: Snippet; aside?: Snippet } = $props();
</script>

<div class="section-head">
	<div class="flex min-w-0 flex-wrap items-end gap-x-4 gap-y-1">
		<div>
			{#if eyebrow}<p class="eyebrow mb-item">{eyebrow}</p>{/if}
			<h2 {id} class="font-display text-title font-bold">{title}</h2>
		</div>
		{@render note?.()}
	</div>
	{#if aside}
		<div class="-mb-2 ml-auto flex shrink-0 items-center gap-1">{@render aside()}</div>
	{/if}
</div>
