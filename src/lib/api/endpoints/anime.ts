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

/**
 * `format` is deliberately absent. The platform serves `format: TV` only and
 * enforces it server-side, so `TV` is the sole accepted value and anything else
 * is a `400 BAD_REQUEST` (api.md, "This platform serves format: TV only").
 * Sending the one legal value adds nothing, and exposing the parameter would
 * offer a filter whose every other setting is an error.
 */
export interface SearchParams extends PageParams {
	q: string;
	genre?: string;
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

// TEMPORARY, never to merge: adds ani.zip stills so the rows can be checked by eye before eruki-be 25 deploys.
export async function getEpisodes(ctx: Ctx, id: number, init?: RequestInit) {
	const res = await apiGet(ctx, `/api/anime/${id}/episodes`, EpisodesResponseSchema, { init });
	try {
		const z = (await (await fetch(`https://api.ani.zip/mappings?anilist_id=${id}`)).json()) as {
			episodes?: Record<string, { image?: string; overview?: string }>;
		};
		for (const e of res.items) {
			const r = z.episodes?.[String(e.number)];
			e.image ??= r?.image?.startsWith('https://') ? r.image : null;
			e.overview ??= r?.overview?.trim() || null;
		}
	} catch {
		// leave the rows as they came
	}
	return res;
}
