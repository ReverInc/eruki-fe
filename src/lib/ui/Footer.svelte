<script lang="ts">
	import { DiscordLogoIcon, XLogoIcon } from 'phosphor-svelte';
	import Logo from './Logo.svelte';
	import VersionChip from './VersionChip.svelte';

	/**
	 * Two tiers: a content row carrying identity and the primary destinations,
	 * and a meta strip with the copyright, the build stamp and the social row.
	 *
	 * The honesty line is a statement of fact about this architecture - the
	 * backend never proxies, hosts or touches a stream - not boilerplate. There
	 * are still no legal or status links: no such page exists, and a dead link
	 * reads worse than an absent one.
	 */
	const browse = [
		{ href: '/', label: 'Home' },
		{ href: '/seasonal', label: 'Seasonal' },
		{ href: '/schedule', label: 'Schedule' },
		{ href: '/search', label: 'Search' }
	];

	const library = [
		{ href: '/history', label: 'History' },
		{ href: '/profile', label: 'Profile' }
	];

	const social = [
		{ href: 'https://x.com/eruki', label: 'X', icon: XLogoIcon },
		{ href: 'https://discord.gg/eruki', label: 'Discord', icon: DiscordLogoIcon }
	];

	const linkClass =
		'text-[13px] text-[var(--color-text-secondary)] transition-colors duration-[var(--transition-fast)] hover:text-[var(--color-accent)]';
	const headingClass =
		'text-[11px] font-normal uppercase tracking-[0.08em] text-[var(--color-text-muted)]';
</script>

<footer class="mt-12" style="border-top: var(--border-hairline);">
	<div
		class="mx-auto flex w-full max-w-[1760px] flex-col gap-8 px-4 py-10 sm:flex-row sm:justify-between sm:gap-16 lg:px-6"
	>
		<div class="flex max-w-[46ch] flex-col gap-3">
			<div class="flex items-center gap-2.5 text-[var(--color-text-primary)]">
				<Logo size={30} />
				<span class="text-lg font-bold tracking-[-0.01em]">Eruki</span>
			</div>
			<p class="text-xs leading-relaxed text-[var(--color-text-muted)]">
				Eruki does not host or store any video. Playback is served by third-party embeds, and
				catalogue data comes from AniList and Jikan.
			</p>
		</div>

		<div class="flex gap-12 sm:gap-16">
			<nav class="flex flex-col gap-2.5" aria-label="Browse">
				<h2 class={headingClass}>Browse</h2>
				{#each browse as item (item.href)}
					<a href={item.href} class={linkClass}>{item.label}</a>
				{/each}
			</nav>

			<nav class="flex flex-col gap-2.5" aria-label="Your library">
				<h2 class={headingClass}>Your library</h2>
				{#each library as item (item.href)}
					<a href={item.href} class={linkClass}>{item.label}</a>
				{/each}
			</nav>
		</div>
	</div>

	<div style="border-top: var(--border-hairline); background: var(--color-bg-surface);">
		<div
			class="mx-auto flex w-full max-w-[1760px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs text-[var(--color-text-muted)] lg:px-6"
		>
			<span class="flex items-center gap-3">
				<span>© 2026 eruki.tv</span>
				<VersionChip />
			</span>
			<nav class="flex items-center gap-1" aria-label="Social">
				{#each social as item (item.href)}
					<a
						href={item.href}
						target="_blank"
						rel="noopener noreferrer"
						aria-label={item.label}
						class="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-muted)] transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)]"
					>
						<item.icon size={16} />
					</a>
				{/each}
			</nav>
		</div>
	</div>
</footer>
