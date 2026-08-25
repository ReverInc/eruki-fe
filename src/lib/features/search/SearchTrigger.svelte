<script lang="ts">
	import { MagnifyingGlassIcon } from 'phosphor-svelte';
	import { openSearchSheet } from './search.svelte';

	/**
	 * The collapsed form of the search field, split out of `CommandPalette` so
	 * the top bar can place it with the other controls on the right instead of
	 * leaving it stranded in the middle where the inline field would be.
	 */
	let { class: className = '' }: { class?: string } = $props();
</script>

<button
	type="button"
	class="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-secondary)] transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)] {className}"
	aria-label="Search"
	onclick={openSearchSheet}
>
	<MagnifyingGlassIcon size={20} />
</button>
