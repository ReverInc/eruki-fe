<script lang="ts">
	import { page } from '$app/state';
	import { refreshAll } from '$app/navigation';
	import { ArrowClockwiseIcon } from 'phosphor-svelte';
	import { buttonVariants } from '#lib/components/ui/button/index.ts';
	import Seo from '#lib/ui/Seo.svelte';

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
		{ href: '/seasonal', label: 'Seasonal' },
		{ href: '/schedule', label: 'Schedule' },
		{ href: '/search', label: 'Search' },
		{ href: '/library', label: 'Library' }
	];

	let retrying = $state(false);
	async function retry(): Promise<void> {
		retrying = true;
		try {
			await refreshAll();
		} finally {
			retrying = false;
		}
	}
</script>

<Seo title={`${status}`} description={body} noindex />

<div class="wrap pt-16 pb-page md:pt-24">
	<div class="grid max-w-[60ch] gap-6">
		<div>
			<p class="eyebrow num mb-item">Error {status}</p>
			<h1 class="font-display text-display font-bold">{heading}</h1>
			<p class="mt-3 leading-relaxed text-ink-2">{body}</p>
		</div>

		<div class="flex flex-wrap items-center gap-3">
			<a href="/" class={buttonVariants()}>Back to home</a>
			{#if isUpstream}
				<button type="button" class={buttonVariants({ variant: 'ghost' })} disabled={retrying} onclick={retry}>
					<ArrowClockwiseIcon aria-hidden="true" class={retrying ? 'animate-spin' : ''} />
					{retrying ? 'Checking' : 'Try again'}
				</button>
			{/if}
		</div>

		<nav class="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-5" aria-label="Suggested pages">
			<span class="text-small text-ink-3">Or start from</span>
			{#each destinations as item (item.href)}
				<a href={item.href} class="text-small font-semibold text-ink-2 hover:text-ink">{item.label}</a>
			{/each}
		</nav>
	</div>
</div>
