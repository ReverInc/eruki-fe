<script lang="ts">
	import { page } from '$app/state';
	import HeaderSearch from './HeaderSearch.svelte';
	import SettingsPopover from './SettingsPopover.svelte';
	import Wordmark from './Wordmark.svelte';
	import { buttonVariants } from '#lib/components/ui/button/index.ts';
	import { cn } from '#lib/utils.ts';
	import { MagnifyingGlassIcon } from 'phosphor-svelte';
	import { isActive, MAIN_NAV } from './nav.ts';

	// Transparent over the page's art, solid surface-1 with blur after 24px of scroll (DESIGN.md: Header).
	let { wide = false, solid = false }: { wide?: boolean; solid?: boolean } = $props();

	let scrolled = $state(false);
	const isSolid = $derived(solid || scrolled);

	$effect(() => {
		const onScroll = () => (scrolled = window.scrollY > 24);
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	});
</script>

<header class="site-header fixed inset-x-0 top-0 z-header" class:is-solid={isSolid}>
	<div class={[wide ? 'wrap-wide' : 'wrap', 'flex h-16 items-center gap-6 lg:gap-10']}>
		<a href="/" class="text-ink" aria-label="Eruki home"><Wordmark /></a>
		<nav aria-label="Main" class="hidden items-center gap-5 md:flex lg:gap-7">
			{#each MAIN_NAV as item (item.href)}
				<a
					href={item.href}
					class="nav-link"
					aria-current={isActive(page.url.pathname, item.href) ? 'page' : undefined}
				>
					{item.label}
				</a>
			{/each}
		</nav>
		<div class="ml-auto flex items-center gap-2">
			<!-- The field needs room; between md and lg a link to /search keeps search one tap away.
			     The search page has its own field, so the header's steps aside there. -->
			{#if page.url.pathname !== '/search'}
				<div class="hidden lg:block">
					<HeaderSearch />
				</div>
				<a
					href="/search"
					class={cn(buttonVariants({ variant: 'icon', size: 'icon' }), 'hidden md:inline-flex lg:hidden')}
					aria-label="Search"
				>
					<MagnifyingGlassIcon size={20} aria-hidden="true" />
				</a>
			{/if}
			<SettingsPopover />
		</div>
	</div>
</header>

<style>
	.site-header::before,
	.site-header::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		transition: opacity var(--duration-base) var(--ease-out);
	}
	.site-header::before {
		background: linear-gradient(
			to bottom,
			color-mix(in srgb, var(--color-canvas) 82%, transparent),
			transparent
		);
	}
	.site-header::after {
		opacity: 0;
		background: color-mix(in srgb, var(--color-surface-1) 92%, transparent);
		backdrop-filter: blur(18px) saturate(1.2);
		-webkit-backdrop-filter: blur(18px) saturate(1.2);
		box-shadow: 0 1px 0 var(--color-line);
	}
	.is-solid::after {
		opacity: 1;
	}
	.is-solid::before {
		opacity: 0;
	}

	.nav-link {
		position: relative;
		padding: 8px 2px;
		font-weight: 500;
		color: var(--color-ink-2);
		transition: color var(--duration-fast);
	}
	.nav-link[aria-current='page'] {
		color: var(--color-ink);
	}
	@media (hover: hover) {
		.nav-link:hover {
			color: var(--color-ink);
		}
	}
	.nav-link[aria-current='page'] {
		font-weight: 600;
	}
	.nav-link[aria-current='page']::after {
		content: '';
		position: absolute;
		left: 2px;
		right: 2px;
		bottom: -2px;
		height: 2px;
		border-radius: 999px;
		background: var(--color-accent);
	}
</style>
