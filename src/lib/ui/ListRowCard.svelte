<script lang="ts">
	import { slugify } from '$lib/domain/slug';
	import { humanizeFormat } from '$lib/domain/status';
	import Chip from './Chip.svelte';
	import StatusDot from './StatusDot.svelte';
	import type { TrendingAnime } from '$lib/api/schemas/anime';

	let { anime, to = 'watch' }: { anime: TrendingAnime; to?: 'watch' | 'info' } = $props();
</script>

<a
	href="/{to}/{anime.id}/{slugify(anime.title)}"
	class="relative flex items-center gap-3 overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-2 transition hover:bg-[var(--color-bg-elevated)]"
	style="border: var(--border-hairline);"
>
	{#if anime.bannerImage}
		<img
			src={anime.bannerImage}
			alt=""
			aria-hidden="true"
			loading="lazy"
			referrerpolicy="no-referrer"
			class="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.08] blur-sm"
		/>
	{/if}
	<div class="relative h-[60px] w-11 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)]">
		{#if anime.coverImage}
			<img
				src={anime.coverImage}
				alt={anime.title}
				loading="lazy"
				referrerpolicy="no-referrer"
				class="h-full w-full object-cover"
			/>
		{/if}
	</div>
	<div class="relative flex min-w-0 flex-1 flex-col gap-1">
		<div class="flex items-center gap-1.5">
			<StatusDot status={anime.status} />
			<span class="line-clamp-1 text-[13px] font-semibold text-[var(--color-text-primary)]">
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
