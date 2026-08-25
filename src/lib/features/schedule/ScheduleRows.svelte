<script lang="ts">
	import { groupByHour } from '$lib/domain/airing';
	import { slugify } from '$lib/domain/slug';
	import type { ScheduleItem } from '$lib/api/schemas/anime';

	/**
	 * One day's airings, grouped by the hour and wrapped across the width.
	 *
	 * The rows wrap rather than sitting in a fixed column count: most hours hold
	 * one or two airings, and a three-column grid spent two thirds of every such
	 * hour on empty cells. A lone row stretches to a readable width instead.
	 *
	 * The 3px left edge encodes state rather than decorating the row: accent
	 * while an episode is still ahead, gone once it has aired. That is the same
	 * marker the drawer uses for the active destination, so it reads as the same
	 * language rather than a stripe borrowed from somewhere else.
	 */
	let {
		items,
		now,
		limit = null
	}: {
		items: ScheduleItem[];
		/** Unix seconds; passed in so a caller can keep one clock for the page. */
		now: number;
		/** Cap the number of rows rendered, for a home-page excerpt. */
		limit?: number | null;
	} = $props();

	const shown = $derived(limit === null ? items : items.slice(0, limit));
	const groups = $derived(groupByHour([...shown].sort((a, b) => a.airingAt - b.airingAt)));

	function timeLabel(airingAt: number): string {
		const d = new Date(airingAt * 1000);
		return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
	}
</script>

{#if groups.length === 0}
	<p class="py-6 text-center text-sm text-[var(--color-text-muted)]">Nothing scheduled this day.</p>
{:else}
	<div class="flex flex-col gap-5">
		{#each groups as group (group.hourLabel)}
			<div class="flex flex-col gap-2">
				<h3
					class="font-mono text-[13px] font-bold tracking-[0.04em] text-[var(--color-text-secondary)]"
				>
					{group.hourLabel}
				</h3>
				<div class="flex flex-wrap gap-2">
					{#each group.items as item (`${item.anime.id}-${item.episode}`)}
						{@const aired = item.airingAt <= now}
						<a
							href="/watch/{item.anime.id}/{slugify(item.anime.title.romaji)}?ep={item.episode}"
							class="group relative flex min-w-[280px] max-w-[560px] flex-1 items-center gap-3 overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] py-2 pl-4 pr-2 transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-bg-elevated)]"
							style="border: var(--border-hairline);"
						>
							{#if !aired}
								<span
									aria-hidden="true"
									class="absolute inset-y-0 left-0 w-[3px] bg-[var(--color-accent)]"
								></span>
							{/if}

							{#if item.anime.bannerImage}
								<!-- The title's own banner, faded out toward the text so it reads as
								     texture behind the row rather than a second image to look at. -->
								<img
									src={item.anime.bannerImage}
									alt=""
									aria-hidden="true"
									loading="lazy"
									referrerpolicy="no-referrer"
									class="pointer-events-none absolute inset-y-0 right-0 h-full w-2/3 object-cover opacity-[0.16] transition-opacity duration-[var(--transition-fast)] group-hover:opacity-[0.24]"
									style="mask-image: linear-gradient(to right, transparent, #000 70%); -webkit-mask-image: linear-gradient(to right, transparent, #000 70%);"
								/>
							{/if}

							<div
								class="relative h-10 w-10 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)]"
							>
								{#if item.anime.coverImage}
									<img
										src={item.anime.coverImage}
										alt=""
										aria-hidden="true"
										loading="lazy"
										referrerpolicy="no-referrer"
										class="h-full w-full object-cover"
									/>
								{/if}
							</div>

							<div class="relative flex min-w-0 flex-1 flex-col gap-0.5">
								<span
									class="line-clamp-1 text-[13px] font-semibold {aired
										? 'text-[var(--color-text-secondary)]'
										: 'text-[var(--color-text-primary)]'}"
									title={item.anime.title.romaji}
								>
									{item.anime.title.romaji}
								</span>
								<span class="font-mono text-[11px] text-[var(--color-text-muted)]">
									EP {item.episode}
								</span>
							</div>

							<span
								class="relative shrink-0 rounded-[var(--radius-sm)] px-1.5 py-1 font-mono text-[11px] leading-none {aired
									? 'text-[var(--color-text-muted)]'
									: 'text-[var(--color-text-primary)]'}"
								style={aired ? '' : 'background: rgba(10,13,17,0.6);'}
							>
								{timeLabel(item.airingAt)}
							</span>
						</a>
					{/each}
				</div>
			</div>
		{/each}
	</div>
{/if}
