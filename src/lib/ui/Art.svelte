<script lang="ts">
	import type { Attachment } from 'svelte/attachments';

	/**
	 * Cover or banner art over its designed fallback: the title's tint as a
	 * gradient with its name in the display face. A missing or failed image
	 * leaves only the fallback, never a broken-image icon or alt text.
	 */
	let {
		src,
		title,
		tint = null,
		quiet = false,
		eager = false,
		class: className = ''
	}: {
		src: string | null | undefined;
		/** Shown in the fallback; the image itself is decorative. */
		title: string;
		/** The title's coverColor, clamped by --tint. */
		tint?: string | null;
		/** Hide the fallback's title, for art behind other text. */
		quiet?: boolean;
		eager?: boolean;
		class?: string;
	} = $props();

	let failed = $state(false);

	// An image can fail before hydration attaches onerror, so check once on mount.
	const checkLoaded: Attachment<HTMLImageElement> = (img) => {
		if (img.complete && img.naturalWidth === 0) failed = true;
	};
</script>

<span
	class={['eruki-img', quiet && 'art-quiet', className]}
	data-alt={title}
	style:--tint-raw={tint ?? undefined}
>
	{#if src && !failed}
		<img
			{src}
			alt=""
			loading={eager ? 'eager' : 'lazy'}
			fetchpriority={eager ? 'high' : undefined}
			decoding="async"
			referrerpolicy="no-referrer"
			onerror={() => (failed = true)}
			{@attach checkLoaded}
		/>
	{/if}
</span>
