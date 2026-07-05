import type { PageServerLoad } from './$types';
import { getTrending, searchAnime } from '$lib/api/endpoints/anime';
import type { TrendingAnime } from '$lib/api/schemas/anime';

const SORTS = ['POPULARITY_DESC', 'SCORE_DESC', 'START_DATE_DESC'] as const;
export type SearchSort = (typeof SORTS)[number];

const FORMATS = ['TV', 'MOVIE', 'OVA', 'ONA', 'SPECIAL', 'TV_SHORT', 'MUSIC'] as const;
export type SearchFormat = (typeof FORMATS)[number];

const STATUSES = ['RELEASING', 'FINISHED', 'NOT_YET_RELEASED'] as const;
export type SearchStatus = (typeof STATUSES)[number];

const SEASONS = ['WINTER', 'SPRING', 'SUMMER', 'FALL'] as const;
export type SearchSeason = (typeof SEASONS)[number];

const EMPTY: TrendingAnime[] = [];

export const load: PageServerLoad = async ({ url, fetch }) => {
	const q = (url.searchParams.get('q') ?? '').trim();

	const sortParam = url.searchParams.get('sort');
	const sort: SearchSort = (SORTS as readonly string[]).includes(sortParam ?? '')
		? (sortParam as SearchSort)
		: 'POPULARITY_DESC';

	const formatParam = url.searchParams.get('format');
	const format: SearchFormat | undefined = (FORMATS as readonly string[]).includes(formatParam ?? '')
		? (formatParam as SearchFormat)
		: undefined;

	const statusParam = url.searchParams.get('status');
	const status: SearchStatus | undefined = (STATUSES as readonly string[]).includes(statusParam ?? '')
		? (statusParam as SearchStatus)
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
		const res =
			mode === 'search'
				? await searchAnime(ctx, q, page)
				: await getTrending(ctx, {
						sort,
						format,
						status,
						season,
						seasonYear: year,
						page,
						perPage: 24
					});
		return {
			q,
			sort,
			format,
			status,
			season,
			year,
			page,
			items: res.items,
			hasMore: res.hasMore,
			mode
		};
	} catch {
		return { q, sort, format, status, season, year, page, items: EMPTY, hasMore: false, mode };
	}
};
