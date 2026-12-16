<script lang="ts">
	import { CaretLeftIcon, CaretRightIcon } from 'phosphor-svelte';
	import { buttonVariants } from '#lib/components/ui/button/index.ts';

	/**
	 * The list routes only know whether another page exists, never how many
	 * there are, so this shows the current page and links either side.
	 */
	let { page, hasNext, href }: { page: number; hasNext: boolean; href: (page: number) => string } = $props();

	const ghost = buttonVariants({ variant: 'ghost', size: 'sm' });
</script>

{#if page > 1 || hasNext}
	<nav class="flex items-center justify-center gap-3" aria-label="Pages">
		{#if page > 1}
			<a class={ghost} href={href(page - 1)} rel="prev"><CaretLeftIcon aria-hidden="true" />Previous</a>
		{/if}
		<span class="num px-2 text-small text-ink-3" aria-current="page">Page {page}</span>
		{#if hasNext}
			<a class={ghost} href={href(page + 1)} rel="next">Next<CaretRightIcon aria-hidden="true" /></a>
		{/if}
	</nav>
{/if}
