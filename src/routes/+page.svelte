<script lang="ts">
	import HeroCarousel from '$lib/features/home/HeroCarousel.svelte';
	import ContinueRail from '$lib/features/home/ContinueRail.svelte';
	import ScheduleBand from '$lib/features/home/ScheduleBand.svelte';
	import SidePanel from '$lib/features/home/SidePanel.svelte';
	import PosterCard from '$lib/ui/PosterCard.svelte';
	import Seo from '$lib/ui/Seo.svelte';
	import { slugify } from '$lib/domain/slug';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const sectionLabel =
		'text-[13px] font-bold uppercase tracking-[0.04em] text-[var(--color-text-secondary)]';
</script>

<Seo
	title="Eruki"
	description="Watch TV anime with a schedule you can read, episode lists that stay honest, and progress that follows you between devices."
/>

<div class="mx-auto flex w-full max-w-[1760px] flex-col gap-8 px-4 py-6 lg:px-8">
	<HeroCarousel items={data.hero} />

	<ContinueRail />

	<div class="flex flex-col gap-8 lg:grid lg:grid-cols-[1fr_340px] lg:items-start">
		<section class="flex flex-col gap-3">
			<div class="flex items-center gap-2">
				<h2 class={sectionLabel}>Latest episodes</h2>
				<span
					class="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.06em] text-[var(--color-text-muted)]"
				>
					<span class="h-1.5 w-1.5 rounded-full bg-[var(--color-status-airing)]"></span>
					Live
				</span>
			</div>
			{#if data.latest.length === 0}
				<p class="text-sm text-[var(--color-text-muted)]">Nothing aired recently.</p>
			{:else}
				<div class="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
					{#each data.latest as item (`${item.anime.id}-${item.episode}`)}
						<PosterCard
							anime={item.anime}
							href="/watch/{item.anime.id}/{slugify(item.anime.title.romaji)}?ep={item.episode}"
							badge="EP {item.episode}"
							showMeta={false}
						/>
					{/each}
				</div>
			{/if}
		</section>

		<SidePanel title="Popular this season" items={data.seasonal} to="watch" />
	</div>

	<ScheduleBand items={data.schedule} />
</div>
