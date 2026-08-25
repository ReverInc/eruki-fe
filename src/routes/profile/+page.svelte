<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { GearSixIcon, SignOutIcon } from 'phosphor-svelte';
	import { getFavorites } from '$lib/api/endpoints/user';
	import type { FavoriteItem } from '$lib/api/schemas/user';
	import { checkSession, openAuthModal, session, signOutUser } from '$lib/features/auth/session.svelte';
	import { openSettingsModal } from '$lib/features/settings/settings-state.svelte';
	import { loadContinueWatching, loadMergedHistory } from '$lib/features/history/history-service';
	import { clearLocalHistory, readLocalHistory } from '$lib/features/history/local-history';
	import { summarizeActivity } from '$lib/domain/activity';
	import type { HistoryEntry } from '$lib/domain/progress';
	import ContinueCard from '$lib/ui/ContinueCard.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import PosterCard from '$lib/ui/PosterCard.svelte';
	import Skeleton from '$lib/ui/Skeleton.svelte';
	import Seo from '$lib/ui/Seo.svelte';
	import { addToast } from '$lib/ui/toasts.svelte';

	/**
	 * Signed out, this page is not a wall. The local mirror is real data that
	 * belongs to this browser, so the activity readout, the on-device rail and
	 * the data controls all render without an account; signing in only adds the
	 * server-backed rails on top.
	 */
	const FAVORITES_CAP = 100;

	let ready = $state(false);
	let favorites: FavoriteItem[] = $state([]);
	let favoritesLoading = $state(false);
	let continueEntries: HistoryEntry[] = $state([]);
	let continueLoading = $state(false);
	let history: HistoryEntry[] = $state([]);
	let confirmingClear = $state(false);

	const avatarInitial = $derived(
		session.user ? (session.user.name || session.user.email).charAt(0).toUpperCase() : ''
	);
	const activity = $derived(summarizeActivity(history));
	const figures = $derived([
		{ value: activity.episodes, label: 'episodes watched' },
		{ value: activity.inProgress, label: 'in progress' },
		{ value: activity.finished, label: 'finished' },
		...(session.user ? [{ value: favorites.length, label: 'favorites' }] : [])
	]);
	const nearFavoritesCap = $derived(favorites.length >= FAVORITES_CAP - 10);

	onMount(async () => {
		await checkSession();
		ready = true;
		history = session.user ? await loadMergedHistory() : readLocalHistory();
		if (session.user) {
			void loadFavorites();
			void loadContinue();
		}
	});

	async function loadFavorites(): Promise<void> {
		favoritesLoading = true;
		try {
			const res = await getFavorites({ fetch: window.fetch });
			favorites = res.items;
		} catch {
			favorites = [];
		} finally {
			favoritesLoading = false;
		}
	}

	async function loadContinue(): Promise<void> {
		continueLoading = true;
		try {
			continueEntries = await loadContinueWatching();
		} catch {
			continueEntries = [];
		} finally {
			continueLoading = false;
		}
	}

	async function handleSignOut(): Promise<void> {
		await signOutUser();
		addToast('Signed out', 'success');
		goto('/');
	}

	function handleExport(): void {
		const entries = readLocalHistory();
		if (entries.length === 0) {
			addToast('Nothing to export yet', 'info');
			return;
		}
		const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = 'eruki-history.json';
		link.click();
		URL.revokeObjectURL(url);
	}

	async function handleClear(): Promise<void> {
		if (!confirmingClear) {
			confirmingClear = true;
			return;
		}
		clearLocalHistory();
		confirmingClear = false;
		// Signed in, the account's rows survive and still count toward the
		// readout, so it is re-merged rather than zeroed.
		history = session.user ? await loadMergedHistory() : [];
		addToast('Local history cleared', 'success');
	}

	const sectionLabel = 'text-[13px] font-bold uppercase tracking-[0.04em] text-[var(--color-text-secondary)]';
	const panel = 'rounded-[var(--radius-md)] bg-[var(--color-bg-surface)]';
	const dataButton =
		'h-9 shrink-0 rounded-[var(--radius-md)] px-3 text-[13px] font-semibold text-[var(--color-text-secondary)] transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)]';
</script>

<!-- Per-user page: never indexed. -->
<Seo title="Profile" description="Your Eruki account, favorites and recent activity." noindex />

<div class="mx-auto flex w-full max-w-[1760px] flex-col gap-8 px-4 py-6 lg:px-8">
	{#if !ready}
		<Skeleton class="h-20 w-full" />
		<Skeleton class="h-40 w-full" />
	{:else}
		<!-- Identity -->
		{#if session.user}
			<section class="flex flex-wrap items-center gap-4">
				{#if session.user.image}
					<img
						src={session.user.image}
						alt=""
						referrerpolicy="no-referrer"
						class="h-16 w-16 shrink-0 rounded-full object-cover"
						style="border: var(--border-hairline);"
					/>
				{:else}
					<div
						class="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)] text-2xl font-extrabold text-[var(--color-on-accent)]"
					>
						{avatarInitial}
					</div>
				{/if}
				<div class="flex min-w-0 flex-1 flex-col gap-0.5">
					<h1 class="truncate text-2xl font-extrabold text-[var(--color-text-primary)]">
						{session.user.name}
					</h1>
					<span class="truncate text-sm text-[var(--color-text-muted)]">{session.user.email}</span>
				</div>
				<div class="flex shrink-0 items-center gap-2">
					<button type="button" class="{dataButton} flex items-center gap-1.5" onclick={openSettingsModal}>
						<GearSixIcon size={16} />
						Settings
					</button>
					<button
						type="button"
						class="{dataButton} flex items-center gap-1.5"
						style="border: var(--border-hairline);"
						onclick={handleSignOut}
					>
						<SignOutIcon size={16} />
						Sign out
					</button>
				</div>
			</section>
		{:else}
			<section class="flex flex-col gap-3">
				<h1 class="text-2xl font-extrabold text-[var(--color-text-primary)]">Your profile</h1>
				<p class="max-w-[60ch] text-sm text-[var(--color-text-secondary)]">
					Sign in to sync favorites across devices and keep your watch history when you switch
					browsers. Everything below is stored in this browser and works without an account.
				</p>
				<div class="flex flex-wrap items-center gap-2">
					<button
						type="button"
						class="flex h-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-accent)] px-4 text-sm font-semibold text-[var(--color-on-accent)] transition-opacity duration-[var(--transition-fast)] hover:opacity-90"
						onclick={openAuthModal}
					>
						Sign in
					</button>
					<button type="button" class="{dataButton} flex items-center gap-1.5" onclick={openSettingsModal}>
						<GearSixIcon size={16} />
						Settings
					</button>
				</div>
			</section>
		{/if}

		<!-- Recent activity: derived from history rows, never presented as a lifetime total -->
		<section class="flex flex-col gap-2">
			<h2 class={sectionLabel}>Recent activity</h2>
			<dl
				class="flex flex-wrap {panel} divide-x divide-[rgba(245,247,250,0.08)]"
				style="border: var(--border-hairline);"
			>
				{#each figures as figure (figure.label)}
					<div class="flex flex-col gap-1 px-5 py-3.5">
						<dd class="font-mono text-2xl font-semibold leading-none text-[var(--color-text-primary)]">
							{figure.value}
						</dd>
						<dt class="text-[11px] uppercase tracking-[0.06em] text-[var(--color-text-muted)]">
							{figure.label}
						</dt>
					</div>
				{/each}
			</dl>
			<p class="text-[11px] text-[var(--color-text-muted)]">
				Counted from your most recent episodes. Older activity is not retained.
			</p>
		</section>

		<!-- Continue watching (server-backed) -->
		{#if session.user}
			<section class="flex flex-col gap-3">
				<div class="flex items-center justify-between">
					<h2 class={sectionLabel}>Continue watching</h2>
					<a href="/history" class="text-[13px] text-[var(--color-accent)] hover:underline">
						View history
					</a>
				</div>
				{#if continueLoading}
					<div class="flex gap-3">
						{#each [0, 1, 2, 3] as i (i)}
							<Skeleton class="h-[90px] w-[248px] shrink-0" />
						{/each}
					</div>
				{:else if continueEntries.length === 0}
					<EmptyState
						message="Nothing in progress. Episodes you play show up here."
						actionHref="/seasonal"
						actionLabel="Browse seasonal"
					/>
				{:else}
					<div class="flex snap-x gap-3 overflow-x-auto pb-1">
						{#each continueEntries as entry (entry.animeId)}
							<div class="w-[248px] shrink-0 snap-start">
								<ContinueCard {entry} />
							</div>
						{/each}
					</div>
				{/if}
			</section>
		{/if}

		<!-- Favorites -->
		{#if session.user}
			<section class="flex flex-col gap-3">
				<div class="flex items-baseline justify-between gap-3">
					<h2 class={sectionLabel}>
						Favorites
						{#if favorites.length > 0}
							<span class="ml-1 font-mono font-normal text-[var(--color-text-muted)]">
								{favorites.length}
							</span>
						{/if}
					</h2>
					{#if nearFavoritesCap}
						<span class="font-mono text-[11px] text-[var(--color-text-muted)]">
							{FAVORITES_CAP} max
						</span>
					{/if}
				</div>
				{#if favoritesLoading}
					<div class="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
						{#each [0, 1, 2, 3, 4, 5] as i (i)}
							<Skeleton class="aspect-[2/3] w-full" />
						{/each}
					</div>
				{:else if favorites.length === 0}
					<EmptyState
						message="No favorites yet. Tap the heart on any title to keep it here."
						actionHref="/seasonal"
						actionLabel="Browse seasonal"
					/>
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
			</section>
		{/if}

		<!-- On this device -->
		<section class="flex flex-col gap-3">
			<h2 class={sectionLabel}>On this device</h2>
			<div class="{panel} divide-y divide-[rgba(245,247,250,0.08)]" style="border: var(--border-hairline);">
				<div class="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
					<div class="flex min-w-0 flex-col gap-0.5">
						<span class="text-sm font-semibold text-[var(--color-text-primary)]">Export your history</span>
						<span class="text-xs text-[var(--color-text-muted)]">
							Download the watch history stored in this browser as JSON.
						</span>
					</div>
					<button type="button" class={dataButton} style="border: var(--border-hairline);" onclick={handleExport}>
						Export
					</button>
				</div>
				<div class="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
					<div class="flex min-w-0 flex-col gap-0.5">
						<span class="text-sm font-semibold text-[var(--color-text-primary)]">Clear local history</span>
						<span class="text-xs text-[var(--color-text-muted)]">
							Removes the episodes stored in this browser.{session.user
								? ' Your account history is not affected.'
								: ''}
						</span>
					</div>
					<button
						type="button"
						class="{dataButton} {confirmingClear
							? 'text-[var(--color-status-dropped)] hover:text-[var(--color-status-dropped)]'
							: ''}"
						style="border: var(--border-hairline);"
						onclick={handleClear}
						onblur={() => (confirmingClear = false)}
					>
						{confirmingClear ? 'Confirm clear' : 'Clear'}
					</button>
				</div>
			</div>
		</section>
	{/if}
</div>
