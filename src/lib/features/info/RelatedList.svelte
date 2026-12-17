<script lang="ts">
	import { ArrowRightIcon } from 'phosphor-svelte';
	import Art from '#lib/ui/Art.svelte';
	import { humanizeFormat, humanizeRelation } from '#lib/domain/status.ts';
	import { slugify } from '#lib/domain/slug.ts';
	import type { AnimeDetail } from '#lib/api/schemas/anime.ts';

	/** Sequels, prequels and side stories, each opening its own title page. */
	let { relations, tint }: { relations: AnimeDetail['relations']; tint: string | null } = $props();
</script>

<section aria-labelledby="related">
	<h2 id="related" class="mb-group font-display text-heading font-bold">Related</h2>
	<ul class="grid gap-3">
		{#each relations as r (r.id)}
			<li>
				<a
					href="/info/{r.id}/{slugify(r.title)}"
					class="card flex items-center gap-inset rounded-md bg-surface-1 p-inset shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors duration-(--duration-fast) hover:bg-surface-2"
					style:--tint-raw={tint ?? undefined}
				>
					<Art src={r.coverImage} title={r.title} {tint} quiet class="aspect-[2/3] w-14 shrink-0 rounded-[6px]" />
					<span class="min-w-0">
						<span class="eyebrow block text-label">{humanizeRelation(r.relationType) || 'Related'}</span>
						<span class="clamp-2 mt-1 block leading-snug font-semibold">{r.title}</span>
						{#if humanizeFormat(r.format)}<span class="mt-0.5 block text-label text-ink-3"
								>{humanizeFormat(r.format)}</span
							>{/if}
					</span>
					<ArrowRightIcon class="ml-auto shrink-0 text-ink-3" aria-hidden="true" />
				</a>
			</li>
		{/each}
	</ul>
</section>
