import { apiGet, apiSend, type Ctx } from '../client';
import {
	AnimeDetailSchema,
	SeriesResponseSchema,
	AnimeListResponseSchema,
	SuggestionsResponseSchema,
	EpisodesResponseSchema,
	ScheduleResponseSchema,
	TitleUpdatesResponseSchema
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

/** Best match by default: a popularity sort ranks a famous near-miss above the title that was typed. */
export const DEFAULT_SORT: SearchSort = 'SEARCH_MATCH';

/**
 * `format` is deliberately absent. The platform serves `format: TV` only and
 * enforces it server-side, so `TV` is the sole accepted value and anything else
 * is a `400 BAD_REQUEST` (api.md, "This platform serves format: TV only").
 * Sending the one legal value adds nothing, and exposing the parameter would
 * offer a filter whose every other setting is an error.
 */
export interface SearchParams extends PageParams {
	q?: string;
	genre?: string;
	tag?: string;
	season?: SeasonalParams['season'];
	year?: number;
	/** `first` lists a series once, by its first season. */
	seasons?: 'first';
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

/** Titles to try next for someone who has `ids`, 100 at most and newest first. A POST, so the ids stay out of server logs. */
export function getSuggestions(ctx: Ctx, ids: number[], perPage: number) {
	return apiSend(ctx, '/api/anime/suggestions', SuggestionsResponseSchema, { method: 'POST', body: { ids, perPage } });
}

export function searchAnime(ctx: Ctx, params: SearchParams) {
	const query = buildQuery({
		q: params.q,
		page: params.page,
		perPage: params.perPage,
		genre: params.genre,
		tag: params.tag,
		season: params.season,
		year: params.year,
		seasons: params.seasons,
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

/** The title's whole series in watch order, itself included. */
export function getSeries(ctx: Ctx, id: number) {
	return apiGet(ctx, `/api/anime/${id}/series`, SeriesResponseSchema);
}

export function getEpisodes(ctx: Ctx, id: number, init?: RequestInit) {
	return apiGet(ctx, `/api/anime/${id}/episodes`, EpisodesResponseSchema, { init });
}

/** What is out for each title, 100 ids at most. A POST, so the ids stay out of server logs. */
export function getTitleUpdates(ctx: Ctx, ids: number[]) {
	return apiSend(ctx, '/api/anime/updates', TitleUpdatesResponseSchema, { method: 'POST', body: { ids } });
}
