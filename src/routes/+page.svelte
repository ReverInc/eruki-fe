<script lang="ts">
	import HeroCarousel from '$lib/features/home/HeroCarousel.svelte';
	import ContinueRail from '$lib/features/home/ContinueRail.svelte';
	import TabbedGrid from '$lib/features/home/TabbedGrid.svelte';
	import SidePanel from '$lib/features/home/SidePanel.svelte';
	import ScheduleWidget from '$lib/features/home/ScheduleWidget.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Eruki · Watch anime</title>
</svelte:head>

<div class="mx-auto flex w-full max-w-[1400px] flex-col gap-8 px-4 py-6">
	<HeroCarousel items={data.hero} />

	<ContinueRail />

	<div class="flex flex-col gap-6 lg:grid lg:grid-cols-[1fr_340px] lg:items-start">
		<div class="flex flex-col gap-8">
			<TabbedGrid initial={data.newest} />
			<div class="grid items-start gap-6 md:grid-cols-2">
				<SidePanel title="Just finished" items={data.justFinished} to="watch" />
				<SidePanel title="Top movies" items={data.topMovies} to="watch" />
			</div>
		</div>
		<div class="flex flex-col gap-4">
			<SidePanel title="Top airing" items={data.topAiring} to="watch" />
			<SidePanel title="Upcoming" items={data.upcoming} to="info" />
			<ScheduleWidget items={data.schedule} />
		</div>
	</div>
</div>
