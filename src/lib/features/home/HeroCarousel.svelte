<script lang="ts">
	import { CaretLeftIcon, CaretRightIcon, PlayIcon } from 'phosphor-svelte';
	import { slugify } from '#lib/domain/slug.ts';
		import { stripHtml } from '#lib/domain/text.ts';
	import Chip from '#lib/ui/Chip.svelte';
	import type { Anime } from '#lib/api/schemas/anime.ts';

	let { items }: { items: Anime[] } = $props();

	let activeIndex = $state(0);
	let hovered = $state(false);
	let focused = $state(false);

	let active = $derived(items[activeIndex]);
	let genresLine = $derived(active?.genres.slice(0, 3).join(', ') ?? '');
	let studio = $derived(active?.studios[0] ?? '');

	function next(): void {
		if (items.length === 0) return;
		activeIndex = (activeIndex + 1) % items.length;
	}

	function prev(): void {
		if (items.length === 0) return;
		activeIndex = (activeIndex - 1 + items.length) % items.length;
	}

	$effect(() => {
		if (items.length <= 1) return;
		if (hovered || focused) return;
		if (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const id = setInterval(() => {
			activeIndex = (activeIndex + 1) % items.length;
		}, 8000);
		return () => clearInterval(id);
	});
</script>

{#if items.length > 0 && active}
	<div
		class="relative h-[460px] w-full overflow-hidden rounded-[var(--radius-md)] md:h-[440px]"
		onmouseenter={() => (hovered = true)}
		onmouseleave={() => (hovered = false)}
		onfocusin={() => (focused = true)}
		onfocusout={() => (focused = false)}
		role="group"
		aria-roledescription="carousel"
	>
		{#if active.bannerImage || active.coverImage}
			<img
				src={active.bannerImage || active.coverImage}
				alt={active.title.romaji}
				loading={activeIndex === 0 ? 'eager' : 'lazy'}
				referrerpolicy="no-referrer"
				class="absolute inset-0 h-full w-full object-cover"
			/>
		{:else}
			<div class="absolute inset-0 bg-[var(--color-bg-elevated)]"></div>
		{/if}
		<div class="absolute inset-0 bg-gradient-to-t from-[var(--color-bg-base)] to-transparent"></div>
		<div class="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent"></div>

		<div class="absolute right-3 top-3 flex items-center gap-2">
			<button
				type="button"
				class="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-black/40 text-[var(--color-text-primary)] transition hover:bg-black/60"
				aria-label="Previous slide"
				onclick={prev}
			>
				<CaretLeftIcon size={16} />
			</button>
			<!-- The counter sits on artwork we do not control, so it carries its own
			     ground rather than relying on the slide behind it being dark. -->
			<span
				class="rounded-[var(--radius-sm)] px-2 py-1 font-mono text-xs leading-none text-[var(--color-text-primary)]"
				style="background: rgba(10,13,17,0.72); backdrop-filter: blur(4px);"
			>
				{activeIndex + 1} / {items.length}
			</span>
			<button
				type="button"
				class="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-black/40 text-[var(--color-text-primary)] transition hover:bg-black/60"
				aria-label="Next slide"
				onclick={next}
			>
				<CaretRightIcon size={16} />
			</button>
		</div>

		<div class="absolute inset-x-0 bottom-0 flex flex-col items-start gap-2 p-4 md:p-6">
			<div class="flex flex-wrap items-center gap-2">
				{#if active.meanScore !== null}
					<Chip mono>★ {active.meanScore}</Chip>
				{/if}
				{#if active.duration !== null}
					<Chip>{active.duration} min</Chip>
				{/if}
				{#if active.episodes !== null}
					<Chip>{active.episodes} ep</Chip>
				{/if}
			</div>
			<h2
				class="line-clamp-2 text-xl font-bold tracking-[-0.02em] leading-[1.05] text-[var(--color-text-primary)] md:text-[40px]"
			>
				{active.title.romaji}
			</h2>
			<p class="text-sm text-[var(--color-text-secondary)]">
				<span>{genresLine}</span>
				{#if studio}
					<span class="opacity-70">{studio}</span>
				{/if}
			</p>
			<p class="max-md:hidden line-clamp-3 max-w-2xl text-sm text-[var(--color-text-secondary)]">
				{stripHtml(active.description)}
			</p>
			<div class="flex items-center gap-2 pt-1">
				<a
					href="/watch/{active.id}/{slugify(active.title.romaji)}"
					class="flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-on-accent)] transition hover:opacity-90"
				>
					<PlayIcon size={16} weight="fill" />
					Watch now
				</a>
				<a
					href="/info/{active.id}/{slugify(active.title.romaji)}"
					class="rounded-[var(--radius-md)] px-4 py-2 text-sm font-semibold text-[var(--color-text-primary)] transition hover:bg-white/10"
					style="border: var(--border-hairline);"
				>
					Details
				</a>
			</div>
		</div>
	</div>
{/if}
