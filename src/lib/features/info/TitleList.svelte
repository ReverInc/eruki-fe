<script lang="ts">
	import { ArrowRightIcon } from 'phosphor-svelte';
	import Art from '#lib/ui/Art.svelte';
	import { aroundCurrent, type TitleRow } from '#lib/domain/series.ts';

	/** Other titles as rows, each opening its own page: a series in watch order, or related titles. */
	let {
		id,
		heading,
		rows,
		tint,
		ordered = false
	}: { id: string; heading: string; rows: TitleRow[]; tint: string | null; ordered?: boolean } = $props();

	const SHORT = 6;
	let all = $state(false);
	const shown = $derived(!ordered || all || rows.length <= SHORT + 1 ? rows : aroundCurrent(rows, SHORT));
</script>

{#snippet content(row: TitleRow)}
	<Art src={row.coverImage} title={row.title} {tint} quiet class="aspect-poster w-14 shrink-0 rounded-sm" />
	<span class="min-w-0">
		{#if row.eyebrow}<span class="eyebrow mb-1 block text-label">{row.eyebrow}</span>{/if}
		<span class="clamp-2 block text-card">{row.title}</span>
		{#if row.meta}<span class="num mt-0.5 block text-label text-ink-3">{row.meta}</span>{/if}
	</span>
{/snippet}

<section aria-labelledby={id}>
	<h2 {id} class="mb-group font-display text-heading">{heading}</h2>
	<svelte:element this={ordered ? 'ol' : 'ul'} class="grid gap-3">
		{#each shown as row (row.id)}
			<li>
				{#if row.href}
					<a
						href={row.href}
						class="card flex items-center gap-inset rounded-md bg-surface-1 p-inset inset-ring inset-ring-line transition-colors duration-(--duration-fast) hover:bg-surface-2"
						style:--tint-raw={tint ?? undefined}
					>
						{@render content(row)}
						<ArrowRightIcon class="ml-auto shrink-0 text-ink-3" aria-hidden="true" />
					</a>
				{:else}
					<div
						class={['flex items-center gap-inset rounded-md p-inset', row.current ? 'bg-surface-3' : 'inset-ring inset-ring-line']}
						aria-current={row.current ? 'true' : undefined}
						style:--tint-raw={tint ?? undefined}
					>
						{@render content(row)}
					</div>
				{/if}
			</li>
		{/each}
	</svelte:element>
	{#if shown.length < rows.length || all}
		<button
			type="button"
			class="mt-1 min-h-11 text-small font-semibold text-ink-2 hover:text-ink"
			aria-expanded={all}
			onclick={() => (all = !all)}>{all ? 'Show fewer' : `Show all ${rows.length}`}</button
		>
	{/if}
</section>
