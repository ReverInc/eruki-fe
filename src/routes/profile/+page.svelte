<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { getFavorites } from '$lib/api/endpoints/user';
	import type { FavoriteItem } from '$lib/api/schemas/user';
	import type { TrendingAnime } from '$lib/api/schemas/anime';
	import { checkSession, openAuthModal, session, signOutUser } from '$lib/features/auth/session.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import PosterCard from '$lib/ui/PosterCard.svelte';
	import { addToast } from '$lib/ui/toasts.svelte';

	let ready = $state(false);
	let favorites: TrendingAnime[] = $state([]);
	let favoritesLoading = $state(false);

	let avatarInitial = $derived(
		session.user ? (session.user.name || session.user.email).charAt(0).toUpperCase() : ''
	);

	onMount(async () => {
		await checkSession();
		ready = true;
		if (session.user) {
			void loadFavorites();
		}
	});

	function mapFavorite(item: FavoriteItem): TrendingAnime {
		return {
			id: item.animeId,
			title: item.anime?.title.romaji ?? 'Unknown',
			titleNative: null,
			coverImage: item.anime?.coverImage ?? null,
			bannerImage: null,
			type: 'TV',
			status: '',
			score: null,
			episodes: null,
			duration: null,
			description: null,
			genres: [],
			studios: []
		};
	}

	async function loadFavorites(): Promise<void> {
		favoritesLoading = true;
		try {
			const ctx = { fetch: window.fetch };
			const items = await getFavorites(ctx);
			favorites = items.map(mapFavorite);
		} catch {
			favorites = [];
		} finally {
			favoritesLoading = false;
		}
	}

	async function handleSignOut(): Promise<void> {
		await signOutUser();
		addToast('Signed out', 'success');
		goto('/');
	}
</script>

<svelte:head>
	<title>Profile · Eruki</title>
</svelte:head>

<div class="mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-4 py-6">
	{#if ready && !session.user}
		<div class="flex flex-col items-center gap-3 py-8">
			<EmptyState message="Sign in to see your profile" />
			<button
				type="button"
				class="flex h-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-accent)] px-4 text-sm font-semibold text-[var(--color-on-accent)] transition hover:opacity-90"
				onclick={openAuthModal}
			>
				Sign in
			</button>
		</div>
	{:else if session.user}
		<div class="flex items-center gap-4">
			<div
				class="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)] text-2xl font-extrabold text-[var(--color-on-accent)]"
			>
				{avatarInitial}
			</div>
			<div class="flex min-w-0 flex-1 flex-col gap-0.5">
				<span class="text-xl font-extrabold text-[var(--color-text-primary)]">{session.user.name}</span>
				<span class="text-sm text-[var(--color-text-muted)]">{session.user.email}</span>
			</div>
			<button
				type="button"
				class="flex h-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] px-3 text-[13px] font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-elevated)]"
				style="border: var(--border-hairline);"
				onclick={handleSignOut}
			>
				Sign out
			</button>
		</div>

		<div class="flex flex-col gap-3">
			<div class="flex items-center justify-between">
				<h2 class="text-lg font-bold text-[var(--color-text-primary)]">Favorites</h2>
				<a href="/history" class="text-sm text-[var(--color-accent)] transition hover:underline">
					View history
				</a>
			</div>
			{#if !favoritesLoading}
				{#if favorites.length === 0}
					<EmptyState message="No favorites yet" actionHref="/trending" actionLabel="Browse trending" />
				{:else}
					<div class="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
						{#each favorites as anime (anime.id)}
							<PosterCard {anime} />
						{/each}
					</div>
				{/if}
			{/if}
		</div>
	{/if}
</div>
