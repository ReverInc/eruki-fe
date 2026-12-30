<script lang="ts">
	import { CalendarBlankIcon, CheckIcon, EyeIcon, EyeSlashIcon, PlayIcon } from 'phosphor-svelte';
	import Art from '#lib/ui/Art.svelte';
	import { airedDate } from '#lib/domain/episodes.ts';
	import type { Episode } from '#lib/api/schemas/anime.ts';

	/**
	 * One episode: number in the display face, title, date, and with `still` the
	 * episode's still and summary (title page only). The current row is
	 * tinted with an accent bar; an upcoming row is not a link and says when it
	 * airs instead (DESIGN.md, Episode row). A spoiler row blurs what could give
	 * the story away (DESIGN.md, Depth).
	 */
	let {
		ep,
		href,
		state: rowState = null,
		share = 0,
		left = null,
		airs = null,
		compact = false,
		still = false,
		spoiler = false,
		pad = 2
	}: {
		ep: Episode;
		href: string;
		state?: 'watched' | 'current' | 'upcoming' | null;
		/** Watched share of the current episode, 0 to 1. */
		share?: number;
		/** "14 min left" for the current episode. */
		left?: string | null;
		/** When an upcoming episode airs, in the viewer's zone; null before mount. */
		airs?: string | null;
		compact?: boolean;
		/** Show the still and summary. Set for every row of a list where any episode has a still, so rows line up. */
		still?: boolean;
		/** Past the viewer's next episode with Hide spoilers on: title, still and summary blur until hover or focus. */
		spoiler?: boolean;
		/** Digits the number is padded to, so a list's numbers line up. */
		pad?: number;
	} = $props();

	let revealed = $state(false);
	let focused = $state(false);
	$effect(() => {
		void ep.number;
		void spoiler;
		revealed = false;
	});

	const name = $derived(ep.title?.trim() || `Episode ${ep.number}`);
	const date = $derived(airedDate(ep.aired));
	const jp = $derived(ep.titleJapanese && ep.titleJapanese !== ep.title ? ep.titleJapanese : null);
	const tag = $derived(ep.filler === true ? 'Filler' : ep.recap === true ? 'Recap' : null);
	const withStill = $derived(still && !compact);
	const blurred = $derived(spoiler && !revealed);
	const srHidden = $derived(blurred && !focused);
	const cls = $derived([
		'ep-row',
		compact && 'is-compact',
		withStill && 'has-still',
		blurred && 'is-spoiler',
		rowState === 'watched' && 'is-watched',
		rowState === 'current' && 'is-current',
		rowState === 'upcoming' && 'is-upcoming'
	]);
</script>

{#snippet body()}
	<span class={['n num', withStill && 'max-sm:hidden']} aria-hidden="true">{String(ep.number).padStart(pad, '0')}</span>
	{#if withStill}
		<span class="relative w-28 self-start overflow-hidden rounded-sm sm:w-40">
			<Art src={ep.image} title={name} quiet class="spoil aspect-video" />
			<span class="ep-badge num absolute top-1.5 left-1.5 sm:hidden" aria-hidden="true">Ep {ep.number}</span>
		</span>
	{/if}
	<span class="min-w-0">
		{#if spoiler && ep.title}
			<!-- Focus lands on mousedown, so this markup must not be swapped by it: replacing the pressed node loses the click. -->
			<span class="clamp-1 block text-card"
				><span class="sr-only">Episode {ep.number}{srHidden ? '' : ': '}</span><span
					class="spoil"
					aria-hidden={srHidden || undefined}>{name}</span
				></span
			>
		{:else}
			<span class={['clamp-1 block text-card', !ep.title && 'text-ink-2']}
				>{#if ep.title}<span class="sr-only">Episode {ep.number}: </span>{/if}{name}</span
			>
		{/if}
		<span class="dot-sep clamp-1 mt-0.5 block text-label text-ink-3">
			{#if jp && !compact}<span class={['jp', spoiler && 'spoil']} lang="ja" aria-hidden={srHidden || undefined}>{jp}</span>{/if}
			{#if rowState === 'upcoming'}<span>Not aired yet</span>
			{:else if date}<span class="num">{date}</span>{/if}
			{#if tag}<span class="text-ink-2">{tag}</span>{/if}
		</span>
		{#if withStill && ep.overview}
			<span class={['clamp-2 mt-1 text-small text-ink-2', spoiler && 'spoil']} aria-hidden={srHidden || undefined}
				>{ep.overview}</span
			>
		{/if}
		{#if rowState === 'current' && share > 0}
			<span class="progress mt-2 block max-w-55"><span style:--p={share}></span></span>
		{/if}
	</span>
	{#if rowState === 'upcoming'}
		{#if airs}<span class="ep-tail chip num !h-8 whitespace-nowrap"
				><CalendarBlankIcon aria-hidden="true" />Airs {airs}</span
			>{/if}
	{:else if rowState === 'current' && left}
		<span class="ep-tail num text-small font-semibold whitespace-nowrap text-accent">{left}</span>
	{:else if rowState === 'watched'}
		<CheckIcon class="size-4.5 text-ink-3" aria-label="Watched" />
	{:else}
		<PlayIcon class="size-4.5 text-ink-3" aria-hidden="true" />
	{/if}
{/snippet}

{#if rowState === 'upcoming'}
	<div class={cls} id="ep-{ep.number}">{@render body()}</div>
{:else if spoiler}
	<div class="flex items-center gap-1">
		<a
			{href}
			class={[...cls, 'min-w-0 flex-1']}
			id="ep-{ep.number}"
			aria-current={rowState === 'current' ? 'true' : undefined}
			onfocusin={() => (focused = true)}
			onfocusout={() => (focused = false)}>{@render body()}</a
		>
		<button
			type="button"
			class="ep-reveal icon-btn shrink-0"
			aria-label={revealed ? `Hide episode ${ep.number} spoiler` : `Show episode ${ep.number} spoiler`}
			aria-pressed={revealed}
			onclick={() => (revealed = !revealed)}
		>
			{#if revealed}<EyeSlashIcon aria-hidden="true" />{:else}<EyeIcon aria-hidden="true" />{/if}
		</button>
	</div>
{:else}
	<a {href} class={cls} id="ep-{ep.number}" aria-current={rowState === 'current' ? 'true' : undefined}
		>{@render body()}</a
	>
{/if}
