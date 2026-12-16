import type { PageServerLoad } from './$types';
import { getSeasonal } from '#lib/api/endpoints/anime.ts';
import type { Anime } from '#lib/api/schemas/anime.ts';
import { currentSeason, SEASONS, type Season } from '#lib/domain/season.ts';

const EMPTY: Anime[] = [];

export const load: PageServerLoad = async ({ url, fetch, setHeaders }) => {
	const now = new Date();
	const defaults = currentSeason(now);
	const currentYear = now.getFullYear();

	const seasonParam = url.searchParams.get('season');
	const season: Season = (SEASONS as readonly string[]).includes(seasonParam ?? '')
		? (seasonParam as Season)
		: defaults.season;

	const yearParam = Number(url.searchParams.get('year'));
	const year =
		Number.isInteger(yearParam) && yearParam >= 1980 && yearParam <= currentYear + 1
			? yearParam
			: defaults.year;

	const pageParam = Number(url.searchParams.get('page'));
	const page = Number.isInteger(pageParam) && pageParam >= 1 ? pageParam : 1;

	try {
		// `/api/anime/seasonal` is sorted POPULARITY_DESC server-side and is not
		// selectable; the old `sort` param was silently discarded upstream.
		const res = await getSeasonal({ fetch }, { season, year, page, perPage: 24 });
		// Only a real result is cached; the empty fallback below is not.
		setHeaders({ 'cache-control': 'public, s-maxage=1800, stale-while-revalidate=86400' });
		return { season, year, page, items: res.items, hasNextPage: res.pageInfo.hasNextPage, failed: false };
	} catch {
		return { season, year, page, items: EMPTY, hasNextPage: false, failed: true };
	}
};
