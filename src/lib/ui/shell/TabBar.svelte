<script lang="ts">
	import { page } from '$app/state';
	import { isActive, MAIN_NAV } from './nav.ts';

	// Phones only (DESIGN.md: Tab bar). 52px items plus the safe area; the active icon sits in an accent pill.
</script>

<nav class="tabbar fixed inset-x-0 bottom-0 z-header grid grid-cols-4 md:hidden" aria-label="Main">
	{#each MAIN_NAV as item (item.href)}
		{@const current = isActive(page.url.pathname, item.href)}
		<a href={item.href} aria-current={current ? 'page' : undefined}>
			<span class="pill">
				<item.icon weight={current ? 'fill' : 'regular'} aria-hidden="true" />
			</span>
			{item.label}
		</a>
	{/each}
</nav>

<style>
	.tabbar {
		/* 6 + 52 + 6 = 64px, the clearance +layout.svelte leaves above the safe area. */
		padding: 6px 8px calc(6px + env(safe-area-inset-bottom));
		background: color-mix(in srgb, var(--color-surface-1) 94%, transparent);
		backdrop-filter: blur(18px);
		-webkit-backdrop-filter: blur(18px);
		box-shadow: 0 -1px 0 var(--color-line);
	}
	a {
		display: grid;
		justify-items: center;
		align-content: center;
		gap: var(--spacing-tight);
		min-height: 52px;
		border-radius: var(--radius-md);
		font: var(--text-caption--font-weight) var(--text-caption) / var(--text-caption--line-height) var(--font-sans);
		color: var(--color-ink-3);
	}
	.pill {
		display: grid;
		place-items: center;
		width: 52px;
		height: 28px;
		border-radius: 999px;
		transition:
			background var(--duration-fast),
			transform var(--duration-fast) var(--ease-out);
	}
	a:active .pill {
		transform: scale(0.92);
	}
	.pill :global(svg) {
		width: 22px;
		height: 22px;
	}
	a[aria-current='page'] {
		color: var(--color-ink);
	}
	a[aria-current='page'] .pill {
		background: color-mix(in oklab, var(--color-accent) 22%, transparent);
		color: var(--color-accent);
	}
</style>
