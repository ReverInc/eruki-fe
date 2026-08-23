<script lang="ts">
	import HeroCarousel from '$lib/features/home/HeroCarousel.svelte';
	import ContinueRail from '$lib/features/home/ContinueRail.svelte';
	import ScheduleWidget from '$lib/features/home/ScheduleWidget.svelte';
	import SidePanel from '$lib/features/home/SidePanel.svelte';
	import PosterCard from '$lib/ui/PosterCard.svelte';
	import { slugify } from '$lib/domain/slug';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const seasonLabel = $derived(
		`${data.season.season.charAt(0)}${data.season.season.slice(1).toLowerCase()} ${data.season.year}`
	);

	function timeLabel(airingAt: number): string {
		const d = new Date(airingAt * 1000);
		return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
	}
</script>

<svelte:head>
	<title>Eruki · Watch anime</title>
</svelte:head>

<div class="mx-auto flex w-full max-w-[1400px] flex-col gap-8 px-4 py-6">
	<HeroCarousel items={data.hero} />

	<ContinueRail />

	<div class="flex flex-col gap-6 lg:grid lg:grid-cols-[1fr_340px] lg:items-start">
		<div class="flex flex-col gap-3">
			<h2 class="text-[15px] font-bold text-[var(--color-text-primary)]">Latest episodes</h2>
			{#if data.latest.length === 0}
				<p class="text-sm text-[var(--color-text-muted)]">Nothing aired recently.</p>
			{:else}
				<div class="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
					{#each data.latest as item (`${item.anime.id}-${item.episode}`)}
						<PosterCard
							anime={item.anime}
							href="/watch/{item.anime.id}/{slugify(item.anime.title.romaji)}?ep={item.episode}"
							topLeft="EP {item.episode}"
							bottomRight={timeLabel(item.airingAt)}
							showMeta={false}
						/>
					{/each}
				</div>
			{/if}
		</div>

		<div class="flex flex-col gap-4">
			<SidePanel title="Popular this {seasonLabel}" items={data.seasonal} to="watch" />
			<ScheduleWidget items={data.schedule} />
		</div>
	</div>
</div>
