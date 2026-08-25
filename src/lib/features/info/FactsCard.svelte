<script lang="ts">
	import Chip from '$lib/ui/Chip.svelte';
	import type { AnimeDetail } from '$lib/api/schemas/anime';

	/**
	 * The only place structured metadata lives. It deliberately does NOT repeat
	 * format / status / season / episode-count - those are the chips beside the
	 * title, sixty pixels away, and printing them twice was the single loudest
	 * inconsistency on the old page.
	 *
	 * A value that is null omits its row. No "N/A", no "?", and no negative
	 * facts: a row only earns its space when it says something.
	 */
	let {
		anime,
		airedCount
	}: {
		anime: AnimeDetail;
		/** Episodes the episode list actually knows about, if any. */
		airedCount: number | null;
	} = $props();

	/**
	 * `anime.episodes` is AniList's PLANNED total. When the aired list is
	 * shorter, showing only the plan advertises episodes that do not exist yet,
	 * so both numbers are shown.
	 */
	const episodesValue = $derived.by(() => {
		const planned = anime.episodes;
		if (airedCount !== null && planned !== null && airedCount !== planned) {
			return `${airedCount} / ${planned}`;
		}
		if (planned !== null) return String(planned);
		if (airedCount !== null) return String(airedCount);
		return null;
	});

	type Row = { label: string; value: string; mono?: boolean };

	const rows = $derived.by(() => {
		const out: Row[] = [];
		if (episodesValue) out.push({ label: 'Episodes', value: episodesValue, mono: true });
		if (anime.duration !== null) out.push({ label: 'Duration', value: `${anime.duration} min`, mono: true });
		// meanScore is 0-100 on this contract; one format, one location.
		if (anime.meanScore !== null) out.push({ label: 'Score', value: `${anime.meanScore}%`, mono: true });
		// A raw count of users, never a rank - the contract carries no ranking.
		if (anime.popularity !== null)
			out.push({ label: 'Popularity', value: `${anime.popularity.toLocaleString()} users`, mono: true });
		if (anime.studios.length > 0) out.push({ label: 'Studios', value: anime.studios.join(', ') });
		return out;
	});
</script>

<div
	class="flex flex-col rounded-[var(--radius-md)] bg-[var(--color-bg-surface)]"
	style="border: var(--border-hairline);"
>
	{#if rows.length > 0}
		<dl class="flex flex-col gap-2.5 p-4">
			{#each rows as row (row.label)}
				<div class="flex items-baseline gap-3">
					<dt
						class="w-[88px] shrink-0 text-[11px] uppercase tracking-[0.06em] text-[var(--color-text-muted)]"
					>
						{row.label}
					</dt>
					<dd
						class="min-w-0 flex-1 text-[13px] text-[var(--color-text-primary)] {row.mono
							? 'font-mono'
							: ''}"
						title={row.value}
					>
						<span class="line-clamp-2">{row.value}</span>
					</dd>
				</div>
			{/each}
		</dl>
	{/if}

	{#if anime.genres.length > 0}
		<div class="flex flex-col gap-2 p-4" style={rows.length > 0 ? 'border-top: var(--border-hairline);' : ''}>
			<span class="text-[11px] uppercase tracking-[0.06em] text-[var(--color-text-muted)]">
				Genres
			</span>
			<!-- Read-only. The API has no genre filter, so these must never look
			     clickable: no hover, no pointer, no link. -->
			<div class="flex flex-wrap gap-1">
				{#each anime.genres as genre (genre)}
					<Chip>{genre}</Chip>
				{/each}
			</div>
		</div>
	{/if}
</div>
