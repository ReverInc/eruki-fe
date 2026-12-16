<script lang="ts">
	import { onMount } from 'svelte';
	import { BookmarkSimpleIcon } from 'phosphor-svelte';
	import { buttonVariants } from '#lib/components/ui/button/index.ts';
	import { isSaved, loadSaved, save, saved, unsave, type SavedTitle } from './saved.svelte.ts';

	/** Save or unsave a title for later; it lands in Library > Saved. */
	let { title }: { title: Omit<SavedTitle, 'savedAt'> } = $props();

	onMount(loadSaved);
	const on = $derived(saved.ready && isSaved(title.animeId));
</script>

<button
	type="button"
	class={buttonVariants({ variant: 'ghost' })}
	aria-pressed={on}
	disabled={!saved.ready}
	onclick={() => (on ? unsave(title.animeId) : save(title))}
>
	<BookmarkSimpleIcon weight={on ? 'fill' : 'regular'} aria-hidden="true" class={on ? 'text-accent-ink' : ''} />
	{on ? 'Saved' : 'Save'}
</button>
