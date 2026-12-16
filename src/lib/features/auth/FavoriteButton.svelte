<script lang="ts">
	import { HeartIcon } from 'phosphor-svelte';
	import { addFavorite, getFavorite, removeFavorite } from '#lib/api/endpoints/user.ts';
	import { addToast } from '#lib/ui/toasts.svelte.ts';
	import { openAuthModal, session } from './session.svelte';

	let { animeId }: { animeId: number } = $props();

	let isFavorite = $state(false);
	let pending = $state(false);

	$effect(() => {
		if (session.user) {
			void loadFavorite();
		} else {
			isFavorite = false;
		}
	});

	async function loadFavorite(): Promise<void> {
		try {
			const ctx = { fetch: window.fetch };
			const result = await getFavorite(ctx, animeId);
			isFavorite = result.favorite;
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
		const next = !previous;
		isFavorite = next;
		pending = true;
		try {
			// PUT and DELETE are separate idempotent routes and neither reports the
			// resulting state, so the verb comes from what we already know and the
			// response is only an acknowledgement.
			const ctx = { fetch: window.fetch };
			if (next) {
				await addFavorite(ctx, animeId);
			} else {
				await removeFavorite(ctx, animeId);
			}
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
	class="flex items-center gap-1.5 rounded-[var(--radius-md)] px-3 py-1.5 text-sm font-semibold transition hover:bg-[var(--color-bg-elevated)] {isFavorite
		? 'text-[var(--color-accent)]'
		: 'text-[var(--color-text-primary)]'}"
	style="border: var(--border-hairline);"
	aria-pressed={isFavorite}
	onclick={handleClick}
>
	<HeartIcon size={14} weight={isFavorite ? 'fill' : 'regular'} />
	Favorite
</button>
