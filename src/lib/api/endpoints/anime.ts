import { apiGet, type Ctx } from '../client';
import {
	AnimeInfoResponseSchema,
	ScheduleResponseSchema,
	TrendingResponseSchema
} from '../schemas/anime';

export interface TrendingParams {
	sort?: string;
	page?: number;
	perPage?: number;
	status?: string;
	format?: string;
	season?: string;
	seasonYear?: number;
}

function buildQuery(params: Record<string, string | number | undefined>): string {
	const usp = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) {
		if (value !== undefined) usp.set(key, String(value));
	}
	const qs = usp.toString();
	return qs ? `?${qs}` : '';
}

export function getTrending(ctx: Ctx, params: TrendingParams = {}) {
	const query = buildQuery({
		sort: params.sort,
		page: params.page,
		perPage: params.perPage,
		status: params.status,
		format: params.format,
		season: params.season,
		seasonYear: params.seasonYear
	});
	return apiGet(ctx, `/api/anime/trending${query}`, TrendingResponseSchema);
}

export function searchAnime(ctx: Ctx, q: string, page = 1) {
	const query = buildQuery({ q, page });
	return apiGet(ctx, `/api/anime/search${query}`, TrendingResponseSchema);
}

export function getSchedule(ctx: Ctx, from?: number, to?: number) {
	const query = buildQuery({ from, to });
	return apiGet(ctx, `/api/anime/schedule${query}`, ScheduleResponseSchema);
}

export function getAnimeInfo(ctx: Ctx, id: number) {
	return apiGet(ctx, `/api/anime/${id}`, AnimeInfoResponseSchema);
}
