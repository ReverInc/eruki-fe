import { apiGet, type Ctx } from '../client';
import {
	AnimeDetailSchema,
	AnimeListResponseSchema,
	EpisodesResponseSchema,
	ScheduleResponseSchema
} from '../schemas/anime';

/**
 * `/api/anime/trending` validates `page` and `perPage` and silently strips
 * everything else - a `sort` or `status` param is accepted, discarded, and
 * never reported. These signatures therefore expose only what the backend
 * actually honours, so a filter that cannot be applied is a compile error
 * rather than a wrong list. See docs/migration/phase-b-plan.md §0.1.
 */
export interface PageParams {
	page?: number;
	perPage?: number;
}

export interface SeasonalParams extends PageParams {
	season: 'WINTER' | 'SPRING' | 'SUMMER' | 'FALL';
	year: number;
}

export const SEARCH_SORTS = [
	'SEARCH_MATCH',
	'POPULARITY_DESC',
	'TRENDING_DESC',
	'SCORE_DESC',
	'START_DATE_DESC',
	'TITLE_ROMAJI'
] as const;
export type SearchSort = (typeof SEARCH_SORTS)[number];

export const SEARCH_FORMATS = ['TV', 'TV_SHORT', 'MOVIE', 'SPECIAL', 'OVA', 'ONA'] as const;
export type SearchFormat = (typeof SEARCH_FORMATS)[number];

export interface SearchParams extends PageParams {
	q: string;
	genre?: string;
	format?: SearchFormat;
	sort?: SearchSort;
}

function buildQuery(params: Record<string, string | number | undefined>): string {
	const usp = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) {
		if (value !== undefined) usp.set(key, String(value));
	}
	const qs = usp.toString();
	return qs ? `?${qs}` : '';
}

export function getTrending(ctx: Ctx, params: PageParams = {}) {
	const query = buildQuery({ page: params.page, perPage: params.perPage });
	return apiGet(ctx, `/api/anime/trending${query}`, AnimeListResponseSchema);
}

export function getSeasonal(ctx: Ctx, params: SeasonalParams) {
	const query = buildQuery({
		season: params.season,
		year: params.year,
		page: params.page,
		perPage: params.perPage
	});
	return apiGet(ctx, `/api/anime/seasonal${query}`, AnimeListResponseSchema);
}

export function searchAnime(ctx: Ctx, params: SearchParams) {
	const query = buildQuery({
		q: params.q,
		page: params.page,
		perPage: params.perPage,
		genre: params.genre,
		format: params.format,
		sort: params.sort
	});
	return apiGet(ctx, `/api/anime/search${query}`, AnimeListResponseSchema);
}

/**
 * The two defaults are independent server-side: sending `from` alone gives a
 * window ending seven days from *now*, not from `from`. Always send both.
 */
export function getSchedule(ctx: Ctx, from: number, to: number) {
	const query = buildQuery({ from, to });
	return apiGet(ctx, `/api/anime/schedule${query}`, ScheduleResponseSchema);
}

export function getAnimeDetail(ctx: Ctx, id: number) {
	return apiGet(ctx, `/api/anime/${id}`, AnimeDetailSchema);
}

export function getEpisodes(ctx: Ctx, id: number) {
	return apiGet(ctx, `/api/anime/${id}/episodes`, EpisodesResponseSchema);
}
