<script lang="ts">
	import { onMount } from 'svelte';
	import { PlayIcon, StarIcon } from 'phosphor-svelte';
	import Art from '#lib/ui/Art.svelte';
	import { buttonVariants } from '#lib/components/ui/button/index.ts';
	import { readLocalHistory } from '#lib/features/history/local-history.ts';
	import { stripHtml } from '#lib/domain/text.ts';
	import { infoHref, mainTitle } from '#lib/domain/title.ts';
	import { slugify } from '#lib/domain/slug.ts';
	import type { HistoryEntry } from '#lib/domain/progress.ts';
	import type { Anime } from '#lib/api/schemas/anime.ts';

	/**
	 * Up to four discovery slides with a 400ms crossfade. Titles already in this
	 * browser's history move to the end so the hero doesn't repeat Continue
	 * watching, and their button resumes instead of starting at Ep 1. One the
	 * viewer is up to date with leaves the hero, which has nothing to add.
	 *
	 * The hero advances every DWELL_MS. The active pager segment fills over that
	 * time and its animationend moves to the next slide, so the bar is the timer
	 * and pausing is just animation-play-state. It pauses while a mouse is over
	 * the hero, focus is inside it or the tab is hidden, and stops for good once
	 * the viewer picks a slide. Reduced motion never starts it.
	 */
	let { items }: { items: Anime[] } = $props();

	const MAX = 4;
	const DWELL_MS = 8000;
	let history = $state<HistoryEntry[]>([]);
	let current = $state(0);
	let auto = $state(false);
	let hovered = $state(false);
	let focused = $state(false);
	let hidden = $state(false);

	onMount(() => {
		history = readLocalHistory();
		auto = !matchMedia('(prefers-reduced-motion: reduce)').matches;
	});

	// A cover stretched across the hero is blurry, so only titles with a banner
	// get a slide. Covers stand in only when no title has one.
	const pool = $derived(items.some((a) => a.bannerImage) ? items.filter((a) => a.bannerImage) : items);
	const watched = $derived(new Map(history.map((h) => [h.animeId, h.completed ? h.episodeNumber + 1 : h.episodeNumber])));
	const episodesOut = (a: Anime) =>
		a.status === 'NOT_YET_RELEASED' ? 0 : a.nextAiringEpisode ? a.nextAiringEpisode.episode - 1 : a.episodes;
	/** The episode to go on with, or null for a title that is new to the viewer or has nothing more out yet. */
	function continueAt(a: Anime): number | null {
		const ep = watched.get(a.id) ?? null;
		const out = episodesOut(a);
		return ep !== null && (out === null || ep <= out) ? ep : null;
	}
	const slides = $derived.by(() => {
		const found = [...pool.filter((a) => !watched.has(a.id)), ...pool.filter((a) => continueAt(a) !== null)];
		return (found.length > 0 ? found : pool).slice(0, MAX);
	});

	const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'long' });
	const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' });
	/** A weekday means the coming one, so a premiere weeks away needs its date. */
	const airDay = (ms: number) => (ms - Date.now() < 6 * 86_400_000 ? weekday : date).format(ms);
	let mounted = $state(false);
	onMount(() => (mounted = true));

	function eyebrow(a: Anime): string {
		const ep = continueAt(a);
		if (ep !== null) return `Up next for you · Episode ${ep}`;
		// The day depends on the viewer's zone, so it is added after mount.
		if (a.nextAiringEpisode && mounted)
			return `Episode ${a.nextAiringEpisode.episode} airs ${airDay(a.nextAiringEpisode.airingAt * 1000)}`;
		if (a.nextAiringEpisode) return 'Airing now';
		return 'Trending';
	}

	function action(a: Anime): { href: string; label: string } {
		if (episodesOut(a) === 0) return { href: infoHref(a), label: 'See details' };
		const ep = continueAt(a);
		return {
			href: `/watch/${a.id}/${slugify(a.title.romaji)}?ep=${ep ?? 1}`,
			label: ep !== null ? `Continue Ep ${ep}` : 'Watch Ep 1'
		};
	}

	function go(n: number): void {
		current = (n + slides.length) % slides.length;
	}

	function pick(n: number): void {
		auto = false;
		go(n);
	}

	function onkeydown(e: KeyboardEvent): void {
		if (e.key === 'ArrowRight') pick(current + 1);
		else if (e.key === 'ArrowLeft') pick(current - 1);
	}

	function onfocusout(e: FocusEvent): void {
		const to = e.relatedTarget;
		focused = to instanceof Node && (e.currentTarget as HTMLElement).contains(to);
	}

	let x0: number | null = null;
	function onpointerdown(e: PointerEvent): void {
		if (e.pointerType !== 'mouse') x0 = e.clientX;
	}
	function onpointerup(e: PointerEvent): void {
		if (x0 === null) return;
		const dx = e.clientX - x0;
		x0 = null;
		if (Math.abs(dx) > 48) pick(current + (dx < 0 ? 1 : -1));
	}
</script>

<svelte:document onvisibilitychange={() => (hidden = document.hidden)} />

{#if slides.length > 0}
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<section
		class={['hero', auto && 'is-auto', (hovered || focused || hidden) && 'is-paused']}
		style:--hero-dwell="{DWELL_MS}ms"
		aria-roledescription="carousel"
		aria-label="Featured"
		{onkeydown}
		{onpointerdown}
		{onpointerup}
		onpointerenter={(e) => (hovered = e.pointerType === 'mouse')}
		onpointerleave={() => (hovered = false)}
		onfocusin={() => (focused = true)}
		{onfocusout}
	>
		{#each slides as a, i (a.id)}
			{@const name = mainTitle(a.title)}
			{@const act = action(a)}
			{@const active = i === current}
			<article
				class={['hero-slide', active && 'is-active']}
				style:--tint-raw={a.coverColor ?? undefined}
				aria-roledescription="slide"
				aria-label="{i + 1} of {slides.length}: {name}"
				aria-hidden={!active}
				inert={!active}
			>
				<Art src={a.bannerImage ?? a.coverImage} title={name} tint={a.coverColor} quiet eager={i === 0} />
				<div class="wrap relative z-raised flex h-full flex-col justify-end pt-20 pb-20 md:pb-16">
					<div class="hero-copy max-w-hero">
						<p class="eyebrow mb-3">{eyebrow(a)}</p>
						<h2 class={['hero-title', name.length > 34 && 'is-long']}><a href={infoHref(a)}>{name}</a></h2>
						<p class="dot-sep num mt-3 text-small text-ink-2 md:text-body">
							{#if a.meanScore}<span class="font-semibold text-ink"
									><StarIcon weight="fill" class="inline align-[-2px] text-ink" aria-label="Score" />
									{a.meanScore}</span
								>{/if}
							{#if a.studios[0]}<span>{a.studios[0]}</span>{/if}
							{#if a.genres.length}<span>{a.genres.slice(0, 2).join(', ')}</span>{/if}
							<span class="hidden sm:inline">{a.episodes ? `${a.episodes} episodes` : 'Ongoing'}</span>
						</p>
						{#if a.description}
							<p class="clamp-2 mt-3 max-w-prose text-ink-2">{stripHtml(a.description)}</p>
						{/if}
						<div class="mt-5 flex items-center gap-4">
							<a class={buttonVariants()} href={act.href}
								>{#if episodesOut(a) !== 0}<PlayIcon weight="fill" aria-hidden="true" />{/if}{act.label}</a
							>
						</div>
					</div>
				</div>
			</article>
		{/each}

		{#if slides.length > 1}
			<div class="pointer-events-none absolute inset-x-0 bottom-0 z-raised">
				<div class="wrap flex items-center justify-end gap-1 pb-3">
					<div class="pager pointer-events-auto" role="group" aria-label="Choose featured title">
						{#each slides as a, i (a.id)}
							<button
								type="button"
								class={['seg', i === current && 'is-active']}
								aria-label={mainTitle(a.title)}
								aria-current={i === current}
								onclick={() => pick(i)}
								onanimationend={() => auto && go(current + 1)}><span></span></button
							>
						{/each}
					</div>
				</div>
			</div>
		{/if}
	</section>
{/if}
