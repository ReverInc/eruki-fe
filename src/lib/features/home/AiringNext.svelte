<script lang="ts">
	import { onMount } from 'svelte';
	import { CaretLeftIcon, CaretRightIcon } from 'phosphor-svelte';
	import Art from '#lib/ui/Art.svelte';
	import { createRailScroll } from '#lib/ui/rail-scroll.svelte.ts';
	import { infoHref, mainTitle } from '#lib/domain/title.ts';
	import type { ScheduleItem } from '#lib/api/schemas/anime.ts';

	/**
	 * The next airings in the viewer's own time zone. Times depend on the zone
	 * and the clock, so the list is built after mount; the server sends none,
	 * which keeps the edge-cached page the same for everyone.
	 */
	let { items }: { items: ScheduleItem[] } = $props();

	const MAX = 12;
	let now = $state<number | null>(null);
	let zone = $state('');

	onMount(() => {
		now = Date.now();
		zone =
			new Intl.DateTimeFormat('en-GB', { timeZoneName: 'shortOffset' })
				.formatToParts(new Date())
				.find((p) => p.type === 'timeZoneName')?.value ?? '';
	});

	const upcoming = $derived(
		now === null
			? []
			: items
					.filter((i) => i.airingAt * 1000 > now!)
					.sort((a, b) => a.airingAt - b.airingAt)
					.slice(0, MAX)
	);

	const day = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
	const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });

	const rail = createRailScroll();
</script>

{#if upcoming.length > 0}
	<section aria-labelledby="airing-next" class="rounded-lg bg-surface-1 p-5 ring ring-line md:p-6 lg:p-7">
		<div class="mb-5 flex flex-wrap items-end gap-x-6 gap-y-1">
			<h2 id="airing-next" class="font-display text-heading">Airing next</h2>
			{#if zone}<p class="order-last basis-full text-label text-ink-3 sm:order-none sm:basis-auto">Times in your time zone ({zone})</p>{/if}
			<div class="-mb-2 ml-auto flex shrink-0 items-center gap-1">
				<a class="see-all" href="/schedule">Full schedule</a>
				<button
					type="button"
					class="icon-btn hidden md:inline-grid"
					aria-label="Scroll Airing next back"
					aria-controls="airing-next-list"
					aria-disabled={rail.atStart}
					onclick={() => rail.page(-1)}><CaretLeftIcon aria-hidden="true" /></button
				>
				<button
					type="button"
					class="icon-btn hidden md:inline-grid"
					aria-label="Scroll Airing next forward"
					aria-controls="airing-next-list"
					aria-disabled={rail.atEnd}
					onclick={() => rail.page(1)}><CaretRightIcon aria-hidden="true" /></button
				>
			</div>
		</div>
		<ol
			id="airing-next-list"
			{@attach rail.track}
			class={[
				'-mx-5 grid auto-cols-[minmax(232px,1fr)] grid-flow-col gap-3 overflow-x-auto px-5 py-2 [scrollbar-width:none] md:-mx-6 md:px-6 lg:-mx-7 lg:px-7',
				!rail.atEnd && 'rail-fade'
			]}
		>
			{#each upcoming as item (`${item.anime.id}-${item.episode}`)}
				{@const name = mainTitle(item.anime.title)}
				{@const at = item.airingAt * 1000}
				<li>
					<a
						href={infoHref(item.anime)}
						class="flex items-center gap-3 rounded-md bg-surface-2 p-3 transition-colors duration-(--duration-fast) hover:bg-surface-3"
						style:--tint-raw={item.anime.coverColor ?? undefined}
					>
						<Art
							src={item.anime.coverImage}
							title={name}
							tint={item.anime.coverColor}
							quiet
							class="aspect-poster w-11 shrink-0 rounded-sm"
						/>
						<span class="min-w-0">
							<span class="block text-label font-semibold text-ink-2"><time datetime={new Date(at).toISOString()}>{day.format(at)}</time></span>
							<span class="num block font-display text-figure text-ink">{time.format(at)}</span>
							<span class="clamp-1 block text-label text-ink-3">{name} · Ep {item.episode}</span>
						</span>
					</a>
				</li>
			{/each}
		</ol>
	</section>
{/if}
