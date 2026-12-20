import { formatCount } from './text.ts';

export interface EpisodeRange {
	start: number;
	end: number;
	label: string;
}

export function episodeRanges(count: number, size = 100): EpisodeRange[] {
	if (count <= 0) return [];
	if (count <= size) return [{ start: 1, end: count, label: `1–${count}` }];

	const ranges: EpisodeRange[] = [];
	for (let start = 1; start <= count; start += size) {
		const end = Math.min(start + size - 1, count);
		const label = start === end ? `${start}` : `${start}–${end}`;
		ranges.push({ start, end, label });
	}
	return ranges;
}

export function rangeForEpisode(ranges: EpisodeRange[], ep: number): EpisodeRange | null {
	return ranges.find((r) => ep >= r.start && ep <= r.end) ?? null;
}

/** "1 ep", "12 eps", "1,150 eps". */
export function episodeCount(n: number): string {
	return `${formatCount(n)} ${n === 1 ? 'ep' : 'eps'}`;
}

export type EpView = 'rows' | 'grid';

/**
 * Rows show a still and a summary, which helps a season of a few dozen
 * episodes. Past 50, or when most episodes have no title, viewers pick by
 * number, so a grid of numbers is the faster view.
 */
export function autoView(episodes: Array<{ number: number; title: string | null }>): EpView {
	if (episodes.length === 0) return 'rows';
	if (episodes.length > 50) return 'grid';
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
 * Whether an episode can't be watched yet. The API's own flag wins; without it
 * (older APIs), anything at or after the next scheduled episode is upcoming.
 */
export function isUpcoming(
	ep: { number: number; hasAired?: boolean },
	next: { episode: number } | null | undefined
): boolean {
	if (ep.hasAired !== undefined) return !ep.hasAired;
	return !!next && ep.number >= next.episode;
}

/** Episodes that have aired, in order. */
export function airedOnly<T extends { number: number; hasAired?: boolean }>(
	episodes: T[],
	next: { episode: number } | null | undefined
): T[] {
	return episodes.filter((e) => !isUpcoming(e, next));
}

/**
 * `Episode.aired` is a full ISO 8601 timestamp; only the calendar date is
 * meaningful for an air date, and the old payload's `airdate` was already
 * `YYYY-MM-DD`.
 */
const AIRED_FMT = new Intl.DateTimeFormat('en-GB', {
	day: 'numeric',
	month: 'short',
	year: 'numeric',
	timeZone: 'UTC'
});

/**
 * The calendar date Jikan reported, "4 Oct 2006", in the same day-first style
 * as the upcoming rows' formatDay. The ISO prefix is read by hand and
 * formatted in UTC rather than parsed with `new Date('2006-10-04')`, which is
 * UTC midnight and would render as the 3rd in the viewer's zone for anyone
 * west of Greenwich - an off-by-one air date on every row. No-break spaces
 * keep the date on one line.
 */
export function airedDate(aired: string | null | undefined): string | null {
	if (!aired) return null;
	const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(aired);
	if (!match) return null;
	const [year, month, day] = match.slice(1).map(Number);
	if (month < 1 || month > 12 || day < 1 || day > 31) return null;
	return AIRED_FMT.format(Date.UTC(year, month - 1, day)).replace(/\s+/g, '\u00a0');
}
