export interface EpisodeRange {
	start: number;
	end: number;
	label: string;
}

export function episodeRanges(count: number, size = 100): EpisodeRange[] {
	if (count <= 0) return [];
	if (count <= size) return [{ start: 1, end: count, label: `1-${count}` }];

	const ranges: EpisodeRange[] = [];
	for (let start = 1; start <= count; start += size) {
		const end = Math.min(start + size - 1, count);
		const label = start === end ? `${start}` : `${start}-${end}`;
		ranges.push({ start, end, label });
	}
	return ranges;
}

export function rangeForEpisode(ranges: EpisodeRange[], ep: number): EpisodeRange | null {
	return ranges.find((r) => ep >= r.start && ep <= r.end) ?? null;
}

export type EpView = 'rows' | 'grid';

export function autoView(episodes: Array<{ number: number; title: string | null }>): EpView {
	if (episodes.length === 0) return 'rows';
	if (episodes.length > 120) return 'grid';
	const titledCount = episodes.filter((e) => (e.title ?? '').trim() !== '').length;
	if (titledCount < episodes.length / 2) return 'grid';
	return 'rows';
}

export function prevNext(
	episodes: Array<{ number: number }>,
	current: number
): { prev: number | null; next: number | null } {
	const sorted = [...episodes].sort((a, b) => a.number - b.number);
	const index = sorted.findIndex((e) => e.number === current);
	if (index === -1) return { prev: null, next: null };
	return {
		prev: index > 0 ? sorted[index - 1].number : null,
		next: index < sorted.length - 1 ? sorted[index + 1].number : null
	};
}

/**
 * `Episode.aired` is a full ISO 8601 timestamp; only the calendar date is
 * meaningful for an air date, and the old payload's `airdate` was already
 * `YYYY-MM-DD`.
 */
export function airedDate(aired: string | null | undefined): string | null {
	if (!aired) return null;
	const match = /^\d{4}-\d{2}-\d{2}/.exec(aired);
	return match ? match[0] : null;
}
