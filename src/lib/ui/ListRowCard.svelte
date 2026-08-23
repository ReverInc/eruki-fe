<script lang="ts">
	import { slugify } from '$lib/domain/slug';
	import { humanizeFormat } from '$lib/domain/status';
	import Chip from './Chip.svelte';
	import StatusDot from './StatusDot.svelte';
	import type { Anime } from '$lib/api/schemas/anime';

	let { anime, to = 'watch' }: { anime: Anime; to?: 'watch' | 'info' } = $props();

	let backdropSrc = $derived(anime.bannerImage ?? anime.coverImage);
	let isCoverFallback = $derived(!anime.bannerImage && !!anime.coverImage);
</script>

<a
	href="/{to}/{anime.id}/{slugify(anime.title.romaji)}"
	class="relative flex items-center gap-3 overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-2 transition hover:bg-[var(--color-bg-elevated)]"
	style="border: var(--border-hairline);"
>
	{#if backdropSrc}
		<img
			src={backdropSrc}
			alt=""
			aria-hidden="true"
			loading="lazy"
			referrerpolicy="no-referrer"
			class="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.30] {isCoverFallback ? 'blur-md scale-110' : ''}"
		/>
		<div
			class="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--color-bg-surface)] from-[35%] via-[var(--color-bg-surface)]/60 via-[60%] to-transparent"
			aria-hidden="true"
		></div>
	{/if}
	<div class="relative h-[60px] w-11 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)]">
		{#if anime.coverImage}
			<img
				src={anime.coverImage}
				alt={anime.title.romaji}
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
				{anime.title.romaji}
			</span>
		</div>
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
	</div>
</a>
