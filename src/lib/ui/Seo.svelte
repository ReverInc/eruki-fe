<script lang="ts">
	import { page } from '$app/state';

	/**
	 * Every head tag a shared link needs, in one place.
	 *
	 * The canonical and `og:url` come from `page.url` rather than a configured
	 * site origin, because deployment is still undecided and a hardcoded domain
	 * would be wrong the moment it changes. The optional `[[slug]]` segment means
	 * several URLs resolve to the same title, so a canonical is not optional
	 * here - without one those read as duplicates.
	 *
	 * `noindex` is for the per-user routes. They are client-rendered and hold
	 * somebody's viewing history; a crawler has no business there.
	 */
	let {
		title,
		description,
		image = null,
		noindex = false,
		type = 'website',
		path = null,
		jsonLd = null
	}: {
		title: string;
		description: string;
		/** Absolute URL. A relative one would break every scraper. */
		image?: string | null;
		noindex?: boolean;
		type?: 'website' | 'video.tv_show';
		/**
		 * The one address for this page, when several resolve to it. A title is
		 * reachable under any slug (English, romaji, none), so its pages pass the
		 * romaji one here; otherwise each variant would name itself canonical.
		 */
		path?: string | null;
		/** Already escaped by `jsonLdScript`, so it can go into a script tag as is. */
		jsonLd?: string | null;
	} = $props();

	const fullTitle = $derived(title === 'Eruki' ? title : `${title} | Eruki`);
	const canonical = $derived(`${page.url.origin}${path ?? page.url.pathname}`);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />
	{#if noindex}
		<meta name="robots" content="noindex, nofollow" />
	{/if}

	<meta property="og:site_name" content="Eruki" />
	<meta property="og:type" content={type} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonical} />
	{#if image}
		<meta property="og:image" content={image} />
	{/if}

	<meta name="twitter:card" content={image ? 'summary_large_image' : 'summary'} />
	<meta name="twitter:title" content={fullTitle} />
	<meta name="twitter:description" content={description} />
	{#if image}
		<meta name="twitter:image" content={image} />
	{/if}
	{#if jsonLd}
		{@html `<script type="application/ld+json">${jsonLd}</script>`}
	{/if}
</svelte:head>
