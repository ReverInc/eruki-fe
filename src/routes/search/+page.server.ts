import type { PageServerLoad } from './$types';
import {
	getSeasonal,
	getTrending,
	searchAnime,
	SEARCH_FORMATS,
	type SearchFormat,
	type SearchSort
} from '$lib/api/endpoints/anime';
import type { Anime } from '$lib/api/schemas/anime';
import { SEASONS, type Season } from '$lib/domain/season';

/**
 * Which filters survive depends on the route that can serve them:
 *
 * - `q` present  -> `/api/anime/search`, which supports `sort`, `format` and
 *   `genre`, and rejects anything outside its enums with a 400.
 * - `q` empty    -> `/api/anime/seasonal` when both season and year are set,
 *   otherwise plain `/api/anime/trending`. Neither takes a sort or a format.
 *
 * `status` has no equivalent on any of the three, so it is gone rather than
 * sent and silently discarded.
 */

const SORTS = ['POPULARITY_DESC', 'SCORE_DESC', 'START_DATE_DESC'] as const satisfies readonly SearchSort[];
export type { SearchSort, SearchFormat };
export type SearchSeason = Season;

const EMPTY: Anime[] = [];

export const load: PageServerLoad = async ({ url, fetch }) => {
	const q = (url.searchParams.get('q') ?? '').trim();

	const sortParam = url.searchParams.get('sort');
	const sort: SearchSort = (SORTS as readonly string[]).includes(sortParam ?? '')
		? (sortParam as SearchSort)
		: 'POPULARITY_DESC';

	const formatParam = url.searchParams.get('format');
	const format: SearchFormat | undefined = (SEARCH_FORMATS as readonly string[]).includes(
		formatParam ?? ''
	)
		? (formatParam as SearchFormat)
		: undefined;

	const seasonParam = url.searchParams.get('season');
	const season: SearchSeason | undefined = (SEASONS as readonly string[]).includes(seasonParam ?? '')
		? (seasonParam as SearchSeason)
		: undefined;

	const currentYear = new Date().getFullYear();
	const yearParam = Number(url.searchParams.get('year'));
	const year =
		Number.isInteger(yearParam) && yearParam >= 1980 && yearParam <= currentYear + 1
			? yearParam
			: undefined;

	const pageParam = Number(url.searchParams.get('page'));
	const page = Number.isInteger(pageParam) && pageParam >= 1 ? pageParam : 1;

	const mode: 'search' | 'browse' = q.length > 0 ? 'search' : 'browse';
	const ctx = { fetch };

	try {
		let res;
		if (mode === 'search') {
			res = await searchAnime(ctx, { q, page, perPage: 24, format, sort });
		} else if (season !== undefined && year !== undefined) {
			res = await getSeasonal(ctx, { season, year, page, perPage: 24 });
		} else {
			res = await getTrending(ctx, { page, perPage: 24 });
		}
		return {
			q,
			sort,
			format,
			season,
			year,
			page,
			items: res.items,
			hasNextPage: res.pageInfo.hasNextPage,
			mode
		};
	} catch {
		return { q, sort, format, season, year, page, items: EMPTY, hasNextPage: false, mode };
	}
};
