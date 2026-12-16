<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { navigating } from '$app/state';
	import favicon from '#lib/assets/eruki.svg';
	import AuthModal from '#lib/features/auth/AuthModal.svelte';
	import { checkSession } from '#lib/features/auth/session.svelte.ts';
	import SettingsModal from '#lib/features/settings/SettingsModal.svelte';
	import SearchSheet from '#lib/features/search/SearchSheet.svelte';
	import Drawer from '#lib/ui/Drawer.svelte';
	import Footer from '#lib/ui/Footer.svelte';
	import Toasts from '#lib/ui/Toasts.svelte';
	import TopBar from '#lib/ui/TopBar.svelte';

	let { children } = $props();

	let drawerOpen = $state(false);

	onMount(() => {
		void checkSession();
	});

	function openDrawer(): void {
		drawerOpen = true;
	}

	function closeDrawer(): void {
		drawerOpen = false;
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#if navigating.to}
	<!-- SvelteKit keeps the old page painted until the next load resolves, so
	     without this a click on a slow route looks like a no-op. -->
	<div
		class="nav-progress fixed inset-x-0 top-0 z-[100] h-0.5 bg-[var(--color-accent)]"
		role="progressbar"
		aria-label="Loading page"
	></div>
{/if}

<div class="flex min-h-dvh flex-col">
	<TopBar onmenu={openDrawer} />
	<Drawer open={drawerOpen} onclose={closeDrawer} />
	<main class="flex-1">
		{@render children()}
	</main>
	<Footer />
</div>

<Toasts />
<AuthModal />
<SettingsModal />
<SearchSheet />

<style>
	.nav-progress {
		transform-origin: left;
		animation: nav-progress 8s cubic-bezier(0.1, 0.6, 0.2, 1) forwards;
	}

	@keyframes nav-progress {
		from {
			transform: scaleX(0.05);
		}
		to {
			transform: scaleX(0.9);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.nav-progress {
			animation: none;
			transform: scaleX(0.5);
		}
	}
</style>
