<script lang="ts">
	import { PlayIcon } from 'phosphor-svelte';
	import { slugify } from '$lib/domain/slug';
	import { stripHtml } from '$lib/domain/text';
	import { humanizeFormat, statusLabel } from '$lib/domain/status';
	import Chip from '$lib/ui/Chip.svelte';
	import StatusDot from '$lib/ui/StatusDot.svelte';
	import type { Anime } from '$lib/api/schemas/anime';

	let { anime }: { anime: Anime } = $props();

	const slug = $derived(slugify(anime.title.romaji));
	const description = $derived(stripHtml(anime.description));
	const genres = $derived(anime.genres.slice(0, 3));
</script>

<div
	class="flex gap-3 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-3"
	style="border: var(--border-hairline);"
>
	<a
		href="/watch/{anime.id}/{slug}"
		class="group relative h-[136px] w-24 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)]"
	>
		{#if anime.coverImage}
			<img
				src={anime.coverImage}
				alt={anime.title.romaji}
				loading="lazy"
				referrerpolicy="no-referrer"
				class="h-full w-full object-cover transition duration-[var(--transition-fast)] group-hover:brightness-[0.55]"
			/>
		{/if}
		<div
			class="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition duration-[var(--transition-fast)] group-hover:opacity-100"
		>
			<PlayIcon size={28} weight="fill" class="text-[var(--color-text-primary)]" />
		</div>
	</a>
	<div class="flex min-w-0 flex-1 flex-col gap-1.5">
		<a
			href="/info/{anime.id}/{slug}"
			class="line-clamp-1 text-[15px] font-bold text-[var(--color-text-primary)] transition hover:text-[var(--color-accent)]"
		>
			{anime.title.romaji}
		</a>
		{#if anime.title.native}
			<span class="line-clamp-1 text-xs text-[var(--color-text-muted)]">{anime.title.native}</span>
		{/if}
		{#if description}
			<p class="line-clamp-3 text-[13px] text-[var(--color-text-secondary)]">{description}</p>
		{/if}
		<div class="flex flex-wrap items-center gap-1.5">
			<div class="flex items-center gap-1">
				<StatusDot status={anime.status} />
				<span class="text-[11px] text-[var(--color-text-secondary)]">{statusLabel(anime.status)}</span>
			</div>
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
		{#if genres.length > 0}
			<div class="flex flex-wrap gap-1">
				{#each genres as genre (genre)}
					<Chip>{genre}</Chip>
				{/each}
			</div>
		{/if}
	</div>
</div>
