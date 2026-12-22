import type { PageServerLoad } from './$types';
import { getSeasonal, getTrending, searchAnime } from '#lib/api/endpoints/anime.ts';
import type { Anime, AnimeListResponse } from '#lib/api/schemas/anime.ts';
import { defaultSort, isFiltered, isFirstSeasonsOnly, readBrowse, type Browse } from '#lib/domain/browse.ts';
import { rankByMatch } from '#lib/features/search/rank.ts';

const EMPTY: Anime[] = [];
const PER_PAGE = 24;

function read(ctx: { fetch: typeof fetch }, b: Browse): Promise<AnimeListResponse> {
	const { q, genre, tag, season, year, page = 1 } = b;
	const sort = b.sort ?? defaultSort(b);
	if (!q && !isFiltered(b) && sort === 'TRENDING_DESC') return getTrending(ctx, { page, perPage: PER_PAGE });
	// A plain season is what most visitors open, and this list may stay cached six times longer.
	if (!q && !genre && !tag && season && year && sort === 'POPULARITY_DESC') {
		return getSeasonal(ctx, { season, year, page, perPage: PER_PAGE });
	}
	const seasons = isFirstSeasonsOnly(b) ? 'first' : undefined;
	return searchAnime(ctx, { q, genre, tag, season, year, seasons, sort, page, perPage: PER_PAGE });
}

export const load: PageServerLoad = async ({ url, fetch, setHeaders }) => {
	const browse = readBrowse(url.searchParams, new Date());
	try {
		const res = await read({ fetch }, browse);
		// Only a real result is cached; the empty fallback below is not.
		setHeaders({ 'cache-control': 'public, s-maxage=300, stale-while-revalidate=3600' });
		return {
			browse,
			items: browse.q && !browse.sort ? rankByMatch(res.items, browse.q) : res.items,
			hasNextPage: res.pageInfo.hasNextPage,
			failed: false
		};
	} catch {
		return { browse, items: EMPTY, hasNextPage: false, failed: true };
	}
};
