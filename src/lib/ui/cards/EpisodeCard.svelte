<script lang="ts">
	import Art from '#lib/ui/Art.svelte';
	import { formatAgo } from '#lib/domain/airing.ts';
	import { mainTitle } from '#lib/domain/title.ts';
	import { slugify } from '#lib/domain/slug.ts';
	import type { Anime } from '#lib/api/schemas/anime.ts';

	/** A 16:9 card for an episode that has aired; it goes straight to the player. */
	let { anime, episode, airingAt }: { anime: Anime; episode: number; airingAt: number } = $props();

	const name = $derived(mainTitle(anime.title));
	// Relative time depends on the clock, so it is filled in after mount to keep
	// the edge-cached HTML and hydration in agreement.
	let now = $state<number | null>(null);
	$effect(() => {
		now = Date.now();
	});
</script>

<a
	href="/watch/{anime.id}/{slugify(anime.title.romaji)}?ep={episode}"
	class="card group block"
	style:--tint-raw={anime.coverColor ?? undefined}
	aria-label="{name}, episode {episode}"
>
	<span class="relative block">
		<Art
			src={anime.bannerImage ?? anime.coverImage}
			title={name}
			tint={anime.coverColor}
			quiet
			class="art aspect-video"
		/>
		<span class="ep-badge absolute top-3 left-3">EP {episode}</span>
	</span>
	<p class="clamp-1 mt-3 text-[15px] font-semibold text-ink">{name}</p>
	<p class="dot-sep num mt-1 text-label text-ink-3">
		<span>Episode {episode}</span>{#if now !== null && airingAt * 1000 <= now}<span
				>{formatAgo(airingAt, now)}</span
			>{/if}
	</p>
</a>
