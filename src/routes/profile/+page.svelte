<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { getFavorites } from '$lib/api/endpoints/user';
	import type { FavoriteItem } from '$lib/api/schemas/user';
	import { checkSession, openAuthModal, session, signOutUser } from '$lib/features/auth/session.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import PosterCard from '$lib/ui/PosterCard.svelte';
	import { addToast } from '$lib/ui/toasts.svelte';

	let ready = $state(false);
	let favorites: FavoriteItem[] = $state([]);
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

	async function loadFavorites(): Promise<void> {
		favoritesLoading = true;
		try {
			const ctx = { fetch: window.fetch };
			const res = await getFavorites(ctx);
			favorites = res.items;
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
						{#each favorites as item (item.animeId)}
							{#if item.anime}
								<PosterCard anime={item.anime} />
							{:else}
								<!-- Ids are never validated on write, so an unresolvable one comes
								     back hydrated as null. Showing the row is more honest than
								     dropping it silently. -->
								<div
									class="flex aspect-[2/3] w-full flex-col items-center justify-center gap-1 rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] p-2 text-center"
									style="border: var(--border-hairline);"
								>
									<span class="text-[11px] text-[var(--color-text-muted)]">Unavailable</span>
									<span class="font-mono text-[11px] text-[var(--color-text-muted)]">#{item.animeId}</span>
								</div>
							{/if}
						{/each}
					</div>
				{/if}
			{/if}
		</div>
	{/if}
</div>
