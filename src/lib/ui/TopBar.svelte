<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { GearSixIcon, ListIcon, ShuffleIcon, UserIcon } from 'phosphor-svelte';
	import CommandPalette from '#lib/features/search/CommandPalette.svelte';
	import SearchTrigger from '#lib/features/search/SearchTrigger.svelte';
	import Logo from './Logo.svelte';
	import { openAuthModal, session } from '#lib/features/auth/session.svelte.ts';
	import { openSettingsModal } from '#lib/features/settings/settings-state.svelte.ts';
	import { randomWatchHref } from '#lib/features/browse/random.ts';
	import { addToast } from './toasts.svelte';

	let { onmenu }: { onmenu: () => void } = $props();

	let randomInFlight = $state(false);
	const avatarInitial = $derived(
		session.user ? (session.user.name || session.user.email).charAt(0).toUpperCase() : ''
	);

	/**
	 * Above `lg` these links ARE the navigation and the hamburger is gone - a
	 * menu button next to the same four destinations it opens is a control that
	 * duplicates what is already on screen. Below `lg` the drawer takes over and
	 * carries the rest (Random, Profile, Settings) with it.
	 */
	const navItems = [
		{ href: '/', label: 'Home' },
		{ href: '/seasonal', label: 'Seasonal' },
		{ href: '/schedule', label: 'Schedule' },
		{ href: '/history', label: 'History' }
	];

	function isActive(href: string): boolean {
		return href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);
	}

	const iconButton =
		'flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-secondary)] transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)]';

	async function handleRandom(): Promise<void> {
		if (randomInFlight) return;
		randomInFlight = true;
		try {
			const href = await randomWatchHref(window.fetch);
			if (!href) {
				addToast('Random pick failed, try again', 'error');
				return;
			}
			goto(href);
		} catch {
			addToast('Random pick failed, try again', 'error');
		} finally {
			randomInFlight = false;
		}
	}
</script>

<header
	class="sticky top-0 z-40 flex h-16 items-center gap-3 px-4 lg:px-8"
	style="background: rgba(10,13,17,0.9); backdrop-filter: blur(12px); border-bottom: var(--border-hairline);"
>
	<div class="flex shrink-0 items-center gap-2">
		<button type="button" class="{iconButton} lg:hidden" aria-label="Open menu" onclick={onmenu}>
			<ListIcon size={20} />
		</button>
		<a
			href="/"
			class="flex items-center gap-2 text-[var(--color-text-primary)] transition-colors duration-[var(--transition-fast)] hover:text-[var(--color-accent)]"
		>
			<Logo size={24} />
			<span class="text-lg font-semibold tracking-[-0.01em]">Eruki</span>
		</a>
	</div>

	<nav class="ml-2 hidden shrink-0 items-center gap-0.5 lg:flex" aria-label="Primary">
		{#each navItems as item (item.href)}
			<a
				href={item.href}
				aria-current={isActive(item.href) ? 'page' : undefined}
				class="rounded-[var(--radius-md)] px-2.5 py-1.5 text-sm font-semibold transition-colors duration-[var(--transition-fast)] {isActive(
					item.href
				)
					? 'text-[var(--color-accent)]'
					: 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)]'}"
			>
				{item.label}
			</a>
		{/each}
	</nav>

	<div class="flex min-w-0 flex-1 justify-center">
		<div class="hidden w-full max-w-xl md:block">
			<CommandPalette />
		</div>
	</div>

	<div class="flex shrink-0 items-center gap-1">
		<SearchTrigger class="md:hidden" />
		<!-- Desktop only: at 360px the bar cannot carry this many controls, so the
		     drawer owns Random and Settings on mobile. -->
		<button
			type="button"
			class="{iconButton} hidden disabled:opacity-50 lg:flex"
			aria-label="Random anime"
			disabled={randomInFlight}
			onclick={handleRandom}
		>
			<ShuffleIcon size={20} />
		</button>
		<button
			type="button"
			class="{iconButton} hidden lg:flex"
			aria-label="Settings"
			onclick={openSettingsModal}
		>
			<GearSixIcon size={20} />
		</button>
		{#if session.user}
			<a
				href="/profile"
				class="ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-accent)] text-sm font-semibold text-[var(--color-on-accent)] transition-opacity duration-[var(--transition-fast)] hover:opacity-90"
				aria-label="Profile"
			>
				{avatarInitial}
			</a>
		{:else}
			<button
				type="button"
				class="ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)] transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-highest)]"
				aria-label="Account"
				onclick={openAuthModal}
			>
				<UserIcon size={18} />
			</button>
		{/if}
	</div>
</header>
