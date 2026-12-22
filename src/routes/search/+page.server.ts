import type { PageServerLoad } from './$types';
import { DEFAULT_SORT, getSeasonal, getTrending, searchAnime, type SearchSort } from '#lib/api/endpoints/anime.ts';
import type { Anime } from '#lib/api/schemas/anime.ts';
import { parseGenre } from '#lib/domain/genres.ts';
import { SEASONS, type Season } from '#lib/domain/season.ts';
import { rankByMatch } from '#lib/features/search/rank.ts';

/**
 * Which filters survive depends on the route that can serve them:
 *
 * - `q` present  -> `/api/anime/search`, which supports `sort` and `genre` (one), and
 *   rejects anything outside its enums with a 400.
 * - `q` empty    -> `/api/anime/seasonal` when both season and year are set,
 *   otherwise plain `/api/anime/trending`. Neither takes a sort.
 *
 * `status` has no equivalent on any of the three, so it is gone rather than
 * sent and silently discarded. `format` is gone for a different reason: the
 * platform serves `format: TV` only and answers 400 for any other value, so a
 * format control could offer exactly one working setting.
 */

const SORTS = ['SEARCH_MATCH', 'POPULARITY_DESC', 'SCORE_DESC', 'START_DATE_DESC'] as const satisfies readonly SearchSort[];
export type { SearchSort };
export type SearchSeason = Season;

const EMPTY: Anime[] = [];

export const load: PageServerLoad = async ({ url, fetch, setHeaders }) => {
	const q = (url.searchParams.get('q') ?? '').trim();

	const sortParam = url.searchParams.get('sort');
	const sort: SearchSort = (SORTS as readonly string[]).includes(sortParam ?? '')
		? (sortParam as SearchSort)
		: DEFAULT_SORT;

	// Only search takes a genre, so it is dropped when there is no query.
	const genre = q ? parseGenre(url.searchParams.get('genre')) : undefined;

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
			res = await searchAnime(ctx, { q, page, perPage: 24, sort, genre });
		} else if (season !== undefined && year !== undefined) {
			res = await getSeasonal(ctx, { season, year, page, perPage: 24 });
		} else {
			res = await getTrending(ctx, { page, perPage: 24 });
		}
		// Only a real result is cached; the empty fallback below is not.
		setHeaders({ 'cache-control': 'public, s-maxage=300, stale-while-revalidate=3600' });
		return {
			q,
			sort,
			genre,
			season,
			year,
			page,
			items: mode === 'search' && sort === 'SEARCH_MATCH' ? rankByMatch(res.items, q) : res.items,
			hasNextPage: res.pageInfo.hasNextPage,
			mode,
			failed: false
		};
	} catch {
		return { q, sort, genre, season, year, page, items: EMPTY, hasNextPage: false, mode, failed: true };
	}
};
