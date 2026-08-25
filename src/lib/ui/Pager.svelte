<script lang="ts">
	import { CaretLeftIcon, CaretRightIcon } from 'phosphor-svelte';

	/**
	 * The list routes only know whether another page exists, never how many there
	 * are, so this prints the current page and nothing it cannot stand behind.
	 */
	let {
		page,
		hasNext,
		onchange
	}: {
		page: number;
		hasNext: boolean;
		onchange: (page: number) => void;
	} = $props();

	const button =
		'flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-highest)] hover:text-[var(--color-text-primary)] disabled:opacity-40 disabled:hover:bg-[var(--color-bg-elevated)]';
</script>

<nav class="flex items-center gap-1.5" aria-label="Pagination">
	<button
		type="button"
		class={button}
		aria-label="Previous page"
		disabled={page <= 1}
		onclick={() => onchange(page - 1)}
	>
		<CaretLeftIcon size={16} />
	</button>
	<span class="min-w-[64px] text-center font-mono text-xs text-[var(--color-text-secondary)]">
		Page {page}
	</span>
	<button
		type="button"
		class={button}
		aria-label="Next page"
		disabled={!hasNext}
		onclick={() => onchange(page + 1)}
	>
		<CaretRightIcon size={16} />
	</button>
</nav>
