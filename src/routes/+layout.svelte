<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import favicon from '$lib/assets/eruki.svg';
	import AuthModal from '$lib/features/auth/AuthModal.svelte';
	import { checkSession } from '$lib/features/auth/session.svelte';
	import SettingsModal from '$lib/features/settings/SettingsModal.svelte';
	import SearchSheet from '$lib/features/search/SearchSheet.svelte';
	import Drawer from '$lib/ui/Drawer.svelte';
	import Footer from '$lib/ui/Footer.svelte';
	import Toasts from '$lib/ui/Toasts.svelte';
	import TopBar from '$lib/ui/TopBar.svelte';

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
