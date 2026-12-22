import type { SearchSort } from '#lib/api/endpoints/anime.ts';
import { parseGenre, type Genre } from './genres.ts';
import { SEASONS, seasonLabel, type Season } from './season.ts';

export const SORTS = ['SEARCH_MATCH', 'TRENDING_DESC', 'POPULARITY_DESC', 'SCORE_DESC', 'START_DATE_DESC'] as const satisfies readonly SearchSort[];
export type Sort = (typeof SORTS)[number];

/** TV anime starts in 1963 on AniList. */
export const FIRST_YEAR = 1963;
/** Studios announce titles about a year ahead. */
export const lastYear = (now: Date) => now.getUTCFullYear() + 1;

/** What the Browse page shows, as its address holds it. */
export interface Browse {
	q?: string;
	genre?: Genre;
	/** An AniList tag, free text because the title page links to every tag a title has. */
	tag?: string;
	season?: Season;
	year?: number;
	sort?: Sort;
	page?: number;
}

const oneOf = <T extends string>(options: readonly T[], value: string | null): T | undefined =>
	options.find((o) => o === value);

/** An unknown or out-of-range value is dropped, so an old or edited link still opens a page. */
export function readBrowse(params: URLSearchParams, now: Date): Browse {
	const year = Number(params.get('year'));
	const page = Number(params.get('page'));
	const q = params.get('q')?.trim().slice(0, 100) || undefined;
	const sort = oneOf(SORTS, params.get('sort'));
	return {
		q,
		genre: parseGenre(params.get('genre')),
		tag: params.get('tag')?.trim().slice(0, 50) || undefined,
		season: oneOf(SEASONS, params.get('season')),
		year: Number.isInteger(year) && year >= FIRST_YEAR && year <= lastYear(now) ? year : undefined,
		sort: sort === 'SEARCH_MATCH' && !q ? undefined : sort,
		page: Number.isInteger(page) && page > 1 ? page : undefined
	};
}

export function browseHref(b: Browse): string {
	const params = new URLSearchParams();
	const { sort, ...rest } = b;
	for (const [key, value] of Object.entries({ ...rest, sort: sort === defaultSort(b) ? undefined : sort })) {
		if (value !== undefined) params.set(key, String(value));
	}
	const qs = params.toString();
	return qs ? `/search?${qs}` : '/search';
}

export const isFiltered = (b: Browse) => Boolean(b.genre || b.tag || b.season || b.year);

export function defaultSort(b: Browse): Sort {
	if (b.q) return 'SEARCH_MATCH';
	return isFiltered(b) ? 'POPULARITY_DESC' : 'TRENDING_DESC';
}

/**
 * Browsing by genre or theme is looking for something to start, and later
 * seasons would fill half the list. A list of one season or year, or a typed
 * title, shows whatever belongs to it.
 */
export const isFirstSeasonsOnly = (b: Browse) => !b.q && !b.season && !b.year && Boolean(b.genre || b.tag);

const SEASON_NAMES: Record<Season, string> = { WINTER: 'Winter', SPRING: 'Spring', SUMMER: 'Summer', FALL: 'Fall' };

/** The filters in words, the most telling first. */
export function browseLabels(b: Browse): string[] {
	const when = b.season && b.year ? seasonLabel({ season: b.season, year: b.year }) : b.season ? SEASON_NAMES[b.season] : b.year;
	return [b.q && `“${b.q}”`, b.tag, b.genre, when && String(when)].filter((l) => l !== undefined && l !== '') as string[];
}

/** The season before or after the one shown, inside the years the page offers. */
export function stepSeason(s: { season: Season; year: number }, by: -1 | 1, now: Date): { season: Season; year: number } | null {
	const i = SEASONS.indexOf(s.season) + by;
	const year = s.year + (i < 0 ? -1 : i > 3 ? 1 : 0);
	return year < FIRST_YEAR || year > lastYear(now) ? null : { season: SEASONS[(i + 4) % 4]!, year };
}
