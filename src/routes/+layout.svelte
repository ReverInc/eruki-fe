<script lang="ts">
	import '../app.css';
	import { navigating, page } from '$app/state';
	import favicon from '#lib/assets/eruki.svg';
	import Toasts from '#lib/ui/Toasts.svelte';
	import SiteFooter from '#lib/ui/shell/SiteFooter.svelte';
	import SiteHeader from '#lib/ui/shell/SiteHeader.svelte';
	import TabBar from '#lib/ui/shell/TabBar.svelte';

	let { children } = $props();

	// The watch page uses the wider container so the player can grow on large screens.
	const wide = $derived(page.route.id?.startsWith('/watch') ?? false);
	// Pages whose art runs under the transparent header skip the header's padding.
	const bleed = $derived(page.route.id === '/' || page.route.id === '/info/[id]/[[slug]]');

	// The bar waits 300ms, so fast navigations (most, with hover preload) never
	// flash it. A timer, not a CSS delay: reduced motion zeroes those delays.
	const PROGRESS_DELAY_MS = 300;
	let slow = $state(false);
	$effect(() => {
		if (!navigating.to) {
			slow = false;
			return;
		}
		const timer = setTimeout(() => (slow = true), PROGRESS_DELAY_MS);
		return () => clearTimeout(timer);
	});
</script>

<svelte:head>
	<link rel="icon" href="/favicon.ico" sizes="32x32" />
	<link rel="icon" href={favicon} type="image/svg+xml" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
	<link rel="manifest" href="/manifest.webmanifest" />
	<meta name="theme-color" content="#11111b" />
</svelte:head>

<a class="skip" href="#main">Skip to content</a>

{#if navigating.to && slow}
	<!-- SvelteKit keeps the old page painted until the next load resolves, so
	     without this a click on a slow route looks like a no-op. -->
	<div class="nav-progress fixed inset-x-0 top-0 z-top h-0.5 bg-accent" aria-hidden="true"></div>
{/if}

<SiteHeader {wide} />
<div class="flex min-h-dvh flex-col pb-[calc(64px+env(safe-area-inset-bottom))] md:pb-0">
	<!-- Focusable from script, for when the part of the page that held focus goes away. -->
	<main id="main" class={['flex-1 outline-none', !bleed && 'pt-16']} tabindex="-1">
		{@render children()}
	</main>
	<SiteFooter />
</div>
<TabBar />
<Toasts />

<style>
	.skip {
		position: fixed;
		top: 12px;
		left: 16px;
		z-index: var(--z-index-top);
		padding: 12px 16px;
		border-radius: var(--radius-md);
		background: var(--color-ink);
		color: var(--color-canvas);
		font-weight: 600;
		transform: translateY(-160%);
		transition: transform var(--duration-fast) var(--ease-out);
	}
	.skip:focus {
		transform: none;
	}

	/* A one-off: creeps toward 90% over 8s and never looks finished on a slow load. */
	.nav-progress {
		--creep: 8s;
		--creep-ease: cubic-bezier(0.1, 0.6, 0.2, 1);
		transform-origin: left;
		animation: nav-progress var(--creep) var(--creep-ease) forwards;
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
