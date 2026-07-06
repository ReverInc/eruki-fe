<script lang="ts">
	import { PlayIcon } from 'phosphor-svelte';
	import { slugify } from '$lib/domain/slug';
	import { humanizeFormat } from '$lib/domain/status';
	import Chip from './Chip.svelte';
	import StatusDot from './StatusDot.svelte';
	import type { TrendingAnime } from '$lib/api/schemas/anime';

	let { anime }: { anime: TrendingAnime } = $props();
</script>

<a
	href="/watch/{anime.id}/{slugify(anime.title)}"
	class="group flex flex-col gap-2 transition-transform duration-[var(--transition-fast)] hover:-translate-y-1"
>
	<div
		class="relative aspect-[2/3] w-full overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)]"
		style="border: var(--border-hairline);"
	>
		{#if anime.coverImage}
			<img
				src={anime.coverImage}
				alt={anime.title}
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
	</div>
	<div class="flex flex-col gap-1">
		<div class="flex items-center gap-1.5">
			<StatusDot status={anime.status} />
			<span class="line-clamp-2 text-sm font-semibold text-[var(--color-text-primary)]">
				{anime.title}
			</span>
		</div>
		<div class="flex flex-wrap gap-1">
			{#if humanizeFormat(anime.type)}
				<Chip>{humanizeFormat(anime.type)}</Chip>
			{/if}
			{#if anime.episodes !== null}
				<Chip>{anime.episodes} ep</Chip>
			{/if}
			{#if anime.score !== null}
				<Chip mono>★ {anime.score}</Chip>
			{/if}
		</div>
	</div>
</a>
