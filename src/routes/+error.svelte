<script lang="ts">
	import { page } from '$app/state';
	import { invalidateAll } from '$app/navigation';
	import { ArrowClockwiseIcon } from 'phosphor-svelte';
	import Seo from '$lib/ui/Seo.svelte';

	/**
	 * 404 is a routine state here, not an edge case: the platform serves TV
	 * titles only, and a non-TV id answers with the same 404 as an id that never
	 * existed. The API cannot tell the two apart and neither can this page, so
	 * the copy names both possibilities instead of asserting the wrong one.
	 */
	const status = $derived(page.status);
	const isNotFound = $derived(status === 404);
	const isUpstream = $derived(status === 502 || status === 503 || status === 504);

	const heading = $derived.by(() => {
		if (isNotFound) return 'We could not find that';
		if (isUpstream) return 'The catalogue is not answering';
		return 'Something went wrong';
	});

	const body = $derived.by(() => {
		if (isNotFound) {
			return 'The page may have moved, or the title is not a TV series. Eruki only carries TV anime, so movies, OVAs and specials are not here.';
		}
		if (isUpstream) {
			return 'Eruki reads its catalogue from AniList and Jikan, and one of them is unreachable right now. This usually clears on its own.';
		}
		return page.error?.message ?? 'An unexpected error stopped this page from loading.';
	});

	const destinations = [
		{ href: '/', label: 'Home' },
		{ href: '/seasonal', label: 'Seasonal' },
		{ href: '/schedule', label: 'Schedule' },
		{ href: '/search', label: 'Search' }
	];

	let retrying = $state(false);
	async function retry(): Promise<void> {
		retrying = true;
		try {
			await invalidateAll();
		} finally {
			retrying = false;
		}
	}
</script>

<Seo title={`${status}`} description={body} noindex />

<div class="mx-auto flex w-full max-w-[1760px] flex-col px-4 py-20 lg:px-8">
	<div class="flex max-w-[60ch] flex-col gap-5">
		<span class="font-mono text-[64px] font-extrabold leading-none text-[var(--color-bg-highest)]">
			{status}
		</span>

		<div class="flex flex-col gap-2">
			<h1 class="text-2xl font-extrabold text-[var(--color-text-primary)]">{heading}</h1>
			<p class="text-sm leading-relaxed text-[var(--color-text-secondary)]">{body}</p>
			{#if page.error?.message && !isNotFound && !isUpstream}
				<p class="font-mono text-xs text-[var(--color-text-muted)]">{page.error.message}</p>
			{/if}
		</div>

		<div class="flex flex-wrap items-center gap-2">
			<a
				href="/"
				class="flex h-10 items-center rounded-[var(--radius-md)] bg-[var(--color-accent)] px-4 text-sm font-semibold text-[var(--color-on-accent)] transition-opacity duration-[var(--transition-fast)] hover:opacity-90"
			>
				Back to home
			</a>
			{#if isUpstream}
				<button
					type="button"
					class="flex h-10 items-center gap-1.5 rounded-[var(--radius-md)] px-4 text-sm font-semibold text-[var(--color-text-secondary)] transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)] disabled:opacity-50"
					style="border: var(--border-hairline);"
					disabled={retrying}
					onclick={retry}
				>
					<ArrowClockwiseIcon size={16} />
					{retrying ? 'Retrying' : 'Try again'}
				</button>
			{/if}
		</div>

		<div class="flex flex-col gap-2 pt-2" style="border-top: var(--border-hairline);">
			<span class="pt-4 text-[11px] uppercase tracking-[0.06em] text-[var(--color-text-muted)]">
				Or start from
			</span>
			<nav class="flex flex-wrap gap-x-5 gap-y-2" aria-label="Suggested pages">
				{#each destinations as item (item.href)}
					<a
						href={item.href}
						class="text-[13px] text-[var(--color-text-secondary)] transition-colors duration-[var(--transition-fast)] hover:text-[var(--color-accent)]"
					>
						{item.label}
					</a>
				{/each}
			</nav>
		</div>
	</div>
</div>
