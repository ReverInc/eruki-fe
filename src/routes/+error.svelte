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
		if (isNotFound) return "We couldn't find that page";
		if (isUpstream) return "The catalogue isn't responding";
		return "This page didn't load";
	});

	const body = $derived.by(() => {
		if (isNotFound) {
			return "It may have moved, or the title isn't a TV series. Eruki only lists TV anime, so movies, OVAs and specials aren't here.";
		}
		if (isUpstream) {
			return "Eruki gets its catalogue from AniList and Jikan, and one of them can't be reached right now. Try again in a minute.";
		}
		return 'Something broke on our side. Reload the page, or start from one of the pages below.';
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

<Seo title={heading} description={body} noindex />

<div class="wrap pt-16 pb-page md:pt-24">
	<div class="grid max-w-prose gap-6">
		<div>
			<p class="eyebrow num mb-item">Error {status}</p>
			<h1 class="font-display text-display">{heading}</h1>
			<p class="mt-3 text-body text-ink-2">{body}</p>
		</div>

		<div class="flex flex-wrap items-center gap-3">
			<a href="/" class={buttonVariants()}>Back to home</a>
			{#if isUpstream}
				<button type="button" class={buttonVariants({ variant: 'ghost' })} disabled={retrying} onclick={retry}>
					<ArrowClockwiseIcon aria-hidden="true" class={retrying ? 'animate-spin' : ''} />
					{retrying ? 'Retrying…' : 'Try again'}
				</button>
			{/if}
		</div>

		<nav class="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-5" aria-label="Suggested pages">
			<span class="text-label text-ink-3">Or start from</span>
			{#each destinations as item (item.href)}
				<a href={item.href} class="text-small font-semibold text-ink-2 hover:text-ink">{item.label}</a>
			{/each}
		</nav>
	</div>
</div>
