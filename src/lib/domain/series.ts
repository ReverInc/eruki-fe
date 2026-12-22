import type { Relation, SeriesEntry } from '#lib/api/schemas/anime.ts';
import { episodeCount } from './episodes.ts';
import { slugify } from './slug.ts';
import { humanizeFormat, humanizeRelation } from './status.ts';
import { infoHref, mainTitle } from './title.ts';

/** A row in the title page's lists of other titles. */
export type TitleRow = {
	id: number;
	title: string;
	/** Null when the title has no page here. */
	href: string | null;
	coverImage: string | null;
	eyebrow: string;
	meta: string;
	current: boolean;
};

export function relatedRow(r: Relation): TitleRow {
	return {
		id: r.id,
		title: r.title,
		href: `/info/${r.id}/${slugify(r.title)}`,
		coverImage: r.coverImage,
		eyebrow: humanizeRelation(r.relationType) || 'Related',
		meta: humanizeFormat(r.format),
		current: false
	};
}

/** A series worth showing in order: at least two titles that can be opened. */
export function isSeries(series: SeriesEntry[]): boolean {
	return series.filter((s) => s.available).length > 1;
}

/** The series as rows. `finished` holds the titles this browser has watched to the end. */
export function seriesRows(series: SeriesEntry[], currentId: number, finished: Set<number>): TitleRow[] {
	return series.map((s) => {
		const current = s.id === currentId;
		const facts = s.available
			? [s.seasonYear, s.episodes ? episodeCount(s.episodes) : null, s.status === 'NOT_YET_RELEASED' ? 'Upcoming' : null]
			: [humanizeFormat(s.format) || 'Other', 'not on Eruki'];
		return {
			id: s.id,
			title: mainTitle(s.title),
			href: s.available && !current ? infoHref(s) : null,
			coverImage: s.coverImage,
			eyebrow: current ? 'You’re here' : finished.has(s.id) ? 'Watched' : '',
			meta: facts.filter(Boolean).join(' · '),
			current
		};
	});
}

/** `size` rows around the current one, so a long series opens on the part that matters. */
export function aroundCurrent(rows: TitleRow[], size: number): TitleRow[] {
	const at = rows.findIndex((r) => r.current);
	const start = Math.max(0, Math.min(at - Math.floor(size / 2), rows.length - size));
	return rows.slice(start, start + size);
}

/** Where a later season stands, and the season to start with. Null for the first one. */
export function placeInSeries(series: SeriesEntry[], currentId: number): { part: number; of: number; first: SeriesEntry } | null {
	const open = series.filter((s) => s.available);
	const at = open.findIndex((s) => s.id === currentId);
	return at > 0 ? { part: at + 1, of: open.length, first: open[0]! } : null;
}
