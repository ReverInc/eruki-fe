<script lang="ts">
	import { onMount } from 'svelte';
	import { HeartIcon } from 'phosphor-svelte';
	import { getFavorite, toggleFavorite } from '$lib/api/endpoints/user';
	import { addToast } from '$lib/ui/toasts.svelte';
	import { openAuthModal, session } from './session.svelte';

	let { animeId }: { animeId: number } = $props();

	let isFavorite = $state(false);
	let pending = $state(false);

	onMount(() => {
		if (session.user) {
			void loadFavorite();
		}
	});

	async function loadFavorite(): Promise<void> {
		try {
			const ctx = { fetch: window.fetch };
			const result = await getFavorite(ctx, animeId);
			isFavorite = result.isFavorite;
		} catch {
			// silently ignore, keep default
		}
	}

	async function handleClick(): Promise<void> {
		if (!session.user) {
			addToast('Sign in to save favorites');
			openAuthModal();
			return;
		}
		if (pending) return;
		const previous = isFavorite;
		isFavorite = !previous;
		pending = true;
		try {
			const ctx = { fetch: window.fetch };
			const result = await toggleFavorite(ctx, animeId);
			isFavorite = result.isFavorite;
		} catch {
			isFavorite = previous;
			addToast('Could not update favorites', 'error');
		} finally {
			pending = false;
		}
	}
</script>

<button
	type="button"
	class="flex items-center gap-1.5 rounded-[var(--radius-md)] px-3 py-1.5 text-[13px] font-semibold transition hover:bg-[var(--color-bg-elevated)] {isFavorite
		? 'text-[var(--color-accent)]'
		: 'text-[var(--color-text-primary)]'}"
	style="border: var(--border-hairline);"
	aria-pressed={isFavorite}
	onclick={handleClick}
>
	<HeartIcon size={14} weight={isFavorite ? 'fill' : 'regular'} />
	Favorite
</button>
