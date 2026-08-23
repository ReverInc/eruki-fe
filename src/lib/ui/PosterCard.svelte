<script lang="ts">
	import { PlayIcon } from 'phosphor-svelte';
	import { slugify } from '$lib/domain/slug';
	import { humanizeFormat } from '$lib/domain/status';
	import Chip from './Chip.svelte';
	import StatusDot from './StatusDot.svelte';
	import type { Anime } from '$lib/api/schemas/anime';

	/**
	 * `topLeft` / `bottomRight` are corner overlays for callers that describe a
	 * single airing rather than the series - the home page's latest-episodes grid
	 * puts the episode number and its air time there. `showMeta` hides the
	 * format/episode-count/score row for those, since a series episode total
	 * sitting next to a specific episode number reads as a contradiction.
	 *
	 * Overlay chrome follows ContinueCard: the same `Chip` in the same
	 * black/50 well, over the same bottom gradient, so artwork can never leave a
	 * corner label unreadable. It renders only when a caller asks for an overlay,
	 * so plain poster grids are untouched.
	 */
	let {
		anime,
		href,
		topLeft = null,
		bottomRight = null,
		showMeta = true
	}: {
		anime: Anime;
		href?: string;
		topLeft?: string | null;
		bottomRight?: string | null;
		showMeta?: boolean;
	} = $props();

	const resolvedHref = $derived(href ?? `/watch/${anime.id}/${slugify(anime.title.romaji)}`);
</script>

<a
	href={resolvedHref}
	class="group flex flex-col gap-2 transition-transform duration-[var(--transition-fast)] hover:-translate-y-1"
>
	<div
		class="relative aspect-[2/3] w-full overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)]"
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
		{#if topLeft || bottomRight}
			<div
				class="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent"
			></div>
		{/if}
		{#if topLeft}
			<div class="pointer-events-none absolute left-2 top-2 rounded-[var(--radius-sm)] bg-black/50 p-0.5">
				<Chip mono>{topLeft}</Chip>
			</div>
		{/if}
		{#if bottomRight}
			<div class="pointer-events-none absolute bottom-2 right-2 rounded-[var(--radius-sm)] bg-black/50 p-0.5">
				<Chip mono>{bottomRight}</Chip>
			</div>
		{/if}
	</div>
	<div class="flex flex-col gap-1">
		<div class="flex items-center gap-1.5">
			<StatusDot status={anime.status} />
			<span class="line-clamp-2 text-sm font-semibold text-[var(--color-text-primary)]">
				{anime.title.romaji}
			</span>
		</div>
		{#if showMeta}
			<div class="flex flex-wrap gap-1">
				{#if humanizeFormat(anime.format)}
					<Chip>{humanizeFormat(anime.format)}</Chip>
				{/if}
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
