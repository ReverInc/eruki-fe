<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import Drawer from '$lib/ui/Drawer.svelte';
	import Footer from '$lib/ui/Footer.svelte';
	import Toasts from '$lib/ui/Toasts.svelte';
	import TopBar from '$lib/ui/TopBar.svelte';

	let { children } = $props();

	let drawerOpen = $state(false);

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
