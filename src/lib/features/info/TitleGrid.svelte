<script lang="ts">
	import { slugify } from '$lib/domain/slug';
	import { humanizeFormat } from '$lib/domain/status';

	/**
	 * Related and recommendations hold 2-12 items on a detail page. A horizontal
	 * rail sized for 20+ leaves most of its width empty at that count, which is
	 * what the watch page's rail components did when they were reused here.
	 * A grid reflows instead.
	 */
	export interface GridItem {
		id: number;
		title: string;
		coverImage: string | null;
		/** Rendered as a corner label - relation type or format. */
		tag?: string | null;
		score?: number | null;
	}

	let { items, limit = 12 }: { items: GridItem[]; limit?: number } = $props();

	const TRACK = 132;
	const GAP = 12;

	const visible = $derived(items.slice(0, limit));

	/**
	 * Tracks are sized, not counted, and the container is capped to the number
	 * of items there actually are. A fixed six-column grid holding two related
	 * titles leaves four empty columns, which reads as a section that failed to
	 * load rather than a section with two entries.
	 */
	const gridStyle = $derived(
		`grid-template-columns: repeat(auto-fill, minmax(${TRACK}px, 1fr));` +
			(visible.length < 6 ? ` max-width: ${visible.length * (TRACK + GAP)}px;` : '')
	);

	/** AniList relation enums read as jargon; a few earn a plainer word. */
	const RELATION_LABELS: Record<string, string> = {
		SIDE_STORY: 'Side story',
		SPIN_OFF: 'Spin-off',
		ALTERNATIVE: 'Alternative',
		CHARACTER: 'Shared character',
		SUMMARY: 'Summary',
		PARENT: 'Parent story',
		SOURCE: 'Source',
		ADAPTATION: 'Adaptation',
		COMPILATION: 'Compilation'
	};

	function humanizeTag(tag: string): string {
		if (RELATION_LABELS[tag]) return RELATION_LABELS[tag];
		const asFormat = humanizeFormat(tag);
		if (asFormat && asFormat !== tag) return asFormat;
		return tag.replace(/_/g, ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase());
	}
</script>

{#if visible.length > 0}
	<div class="grid gap-3" style={gridStyle}>
		{#each visible as item (item.id)}
			<a
				href="/info/{item.id}/{slugify(item.title)}"
				class="group flex flex-col gap-2 transition-transform duration-[var(--transition-fast)] hover:-translate-y-1 motion-reduce:transform-none"
			>
				<div
					class="relative aspect-[2/3] w-full overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] transition-colors duration-[var(--transition-fast)] group-hover:border-[var(--color-accent-25)]"
					style="border: var(--border-hairline);"
				>
					{#if item.coverImage}
						<img
							src={item.coverImage}
							alt={item.title}
							loading="lazy"
							referrerpolicy="no-referrer"
							class="h-full w-full object-cover transition duration-[var(--transition-fast)] group-hover:brightness-[0.55]"
						/>
					{/if}
					{#if item.tag}
						<span
							class="pointer-events-none absolute left-2 top-2 rounded-[var(--radius-sm)] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.06em] leading-none text-[var(--color-text-primary)]"
							style="background: rgba(10,13,17,0.86); backdrop-filter: blur(4px);"
						>
							{humanizeTag(item.tag)}
						</span>
					{/if}
				</div>
				<p
					class="line-clamp-2 h-10 text-[13px] font-semibold leading-5 text-[var(--color-text-primary)]"
				>
					{item.title}
				</p>
				{#if item.score != null}
					<span class="-mt-1 font-mono text-[11px] text-[var(--color-text-muted)]">★ {item.score}</span>
				{/if}
			</a>
		{/each}
	</div>
{/if}
