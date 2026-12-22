<script lang="ts">
	import { onMount } from 'svelte';
	import Poster from '#lib/ui/cards/Poster.svelte';
	import Rail from '#lib/ui/Rail.svelte';
	import { infoHref, mainTitle } from '#lib/domain/title.ts';
	import { readLocalHistory } from '#lib/features/history/local-history.ts';
	import { readSaved } from '#lib/features/library/saved.svelte.ts';
	import type { Suggestion } from '#lib/api/schemas/anime.ts';
	import { libraryIds, loadForYou } from './for-you.ts';

	/** Titles close to what this browser has watched or saved. Not drawn on a first visit. */
	let items = $state<Suggestion[]>([]);

	onMount(async () => {
		items = await loadForYou(libraryIds(readLocalHistory(), readSaved()));
	});
</script>

{#if items.length > 0}
	<Rail id="for-you" title="For you" kind="posters">
		{#each items as { anime, because } (anime.id)}
			<li>
				<Poster href={infoHref(anime)} title={mainTitle(anime.title)} src={anime.coverImage} tint={anime.coverColor}>
					{#snippet meta()}<span>Like {mainTitle(because.title)}</span>{/snippet}
				</Poster>
			</li>
		{/each}
	</Rail>
{/if}
