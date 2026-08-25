<script lang="ts">
	import { PlayIcon } from 'phosphor-svelte';
	import { slugify } from '$lib/domain/slug';
	import Chip from './Chip.svelte';
	import StatusDot from './StatusDot.svelte';
	import type { Anime } from '$lib/api/schemas/anime';

	/**
	 * `badge` is a corner label for callers describing a single airing rather
	 * than the series - the home page's latest-episodes grid puts the episode
	 * number there. `showMeta` hides the episode-count/score row for those,
	 * since a series episode total sitting next to a specific episode number
	 * reads as a contradiction.
	 *
	 * Exactly one darkening ever touches the artwork: the badge's own pill.
	 * There is no resting scrim and no gradient - stacking a filled chip inside
	 * a dark well on top of a gradient is three layers doing one job, and it
	 * dulls the cover it is sitting on. Everything else lives below the image,
	 * on page ground, where a normal chip is already legible.
	 */
	let {
		anime,
		href,
		badge = null,
		caption = null,
		showMeta = true
	}: {
		anime: Anime;
		href?: string;
		badge?: string | null;
		/** A single fact about this airing, printed under the title. */
		caption?: string | null;
		showMeta?: boolean;
	} = $props();

	const resolvedHref = $derived(href ?? `/watch/${anime.id}/${slugify(anime.title.romaji)}`);
</script>

<a
	href={resolvedHref}
	class="group flex flex-col gap-2 transition-transform duration-[var(--transition-fast)] hover:-translate-y-1 motion-reduce:transform-none"
>
	<div
		class="relative aspect-[2/3] w-full overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] transition-colors duration-[var(--transition-fast)] group-hover:border-[var(--color-accent-25)]"
		style="border: var(--border-hairline);"
	>
		{#if anime.coverImage}
			<img
				src={anime.coverImage}
				alt={anime.title.romaji}
				loading="lazy"
				referrerpolicy="no-referrer"
				class="h-full w-full object-cover transition duration-[var(--transition-fast)] group-hover:brightness-[0.55]"
			/>
		{:else}
			<div class="flex h-full w-full items-center justify-center">
				<PlayIcon size={28} class="text-[var(--color-text-muted)]" />
			</div>
		{/if}
		<div
			class="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition duration-[var(--transition-fast)] group-hover:opacity-100"
		>
			<PlayIcon size={36} weight="fill" class="text-[var(--color-text-primary)]" />
		</div>
		{#if badge}
			<span
				class="pointer-events-none absolute left-2 top-2 rounded-[var(--radius-sm)] px-1.5 py-0.5 font-mono text-[11px] font-semibold leading-none text-[var(--color-text-primary)]"
				style="background: rgba(10,13,17,0.86); backdrop-filter: blur(4px);"
			>
				{badge}
			</span>
		{/if}
	</div>
	<div class="flex flex-col gap-1">
		<!-- Two lines are reserved whether or not the title needs them, so a grid
		     of these does not go ragged on the row below. -->
		<p
			class="line-clamp-2 h-10 text-sm font-semibold leading-5 text-[var(--color-text-primary)]"
		>
			<span class="mr-1.5 inline-block align-middle"><StatusDot status={anime.status} /></span>{anime
				.title.romaji}
		</p>
		{#if caption}
			<span class="-mt-0.5 font-mono text-[11px] text-[var(--color-text-muted)]">{caption}</span>
		{/if}
		{#if showMeta}
			<div class="flex flex-wrap gap-1">
				{#if anime.episodes !== null}
					<Chip>{anime.episodes} ep</Chip>
				{/if}
				{#if anime.meanScore !== null}
					<Chip mono>★ {anime.meanScore}</Chip>
				{/if}
			</div>
		{/if}
	</div>
</a>
