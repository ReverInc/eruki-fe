<script lang="ts">
	import { CalendarBlankIcon, CheckIcon, PlayIcon } from 'phosphor-svelte';
	import { airedDate } from '#lib/domain/episodes.ts';
	import type { Episode } from '#lib/api/schemas/anime.ts';

	/**
	 * One episode: number in the display face, title, date. The current row is
	 * tinted with an accent bar; an upcoming row is not a link and says when it
	 * airs instead (DESIGN.md, Episode row).
	 */
	let {
		ep,
		href,
		state = null,
		share = 0,
		left = null,
		airs = null,
		compact = false,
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
		/** Digits the number is padded to, so a list's numbers line up. */
		pad?: number;
	} = $props();

	const name = $derived(ep.title?.trim() || `Episode ${ep.number}`);
	const date = $derived(airedDate(ep.aired));
	const jp = $derived(ep.titleJapanese && ep.titleJapanese !== ep.title ? ep.titleJapanese : null);
	const tag = $derived(ep.filler === true ? 'Filler' : ep.recap === true ? 'Recap' : null);
	const cls = $derived([
		'ep-row',
		compact && 'is-compact',
		state === 'watched' && 'is-watched',
		state === 'current' && 'is-current',
		state === 'upcoming' && 'is-upcoming'
	]);
</script>

{#snippet body()}
	<span class="n num" aria-hidden="true">{String(ep.number).padStart(pad, '0')}</span>
	<span class="min-w-0">
		<span class={['clamp-1 block leading-snug font-semibold', !ep.title && 'text-ink-2']}
			>{#if ep.title}<span class="sr-only">Episode {ep.number}: </span>{/if}{name}</span
		>
		<span class="dot-sep clamp-1 mt-0.5 block text-label text-ink-3">
			{#if jp && !compact}<span class="jp" lang="ja">{jp}</span>{/if}
			{#if state === 'upcoming'}<span>Not aired yet</span>
			{:else if date}<span class="num">{date}</span>{/if}
			{#if tag}<span class="text-ink-2">{tag}</span>{/if}
		</span>
		{#if state === 'current' && share > 0}
			<span class="progress mt-2 block max-w-[220px]"><span style:--p={share}></span></span>
		{/if}
	</span>
	{#if state === 'upcoming'}
		{#if airs}<span class="chip num !h-8 whitespace-nowrap"
				><CalendarBlankIcon aria-hidden="true" />Airs {airs}</span
			>{/if}
	{:else if state === 'current' && left}
		<span class="num text-small font-semibold whitespace-nowrap text-accent-ink">{left}</span>
	{:else if state === 'watched'}
		<CheckIcon class="text-lg text-ink-3" aria-label="Watched" />
	{:else}
		<PlayIcon class="text-lg text-ink-3" aria-hidden="true" />
	{/if}
{/snippet}

{#if state === 'upcoming'}
	<div class={cls} id="ep-{ep.number}">{@render body()}</div>
{:else}
	<a {href} class={cls} id="ep-{ep.number}" aria-current={state === 'current' ? 'true' : undefined}
		>{@render body()}</a
	>
{/if}
