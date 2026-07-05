import type { PageServerLoad } from './$types';
import { getTrending } from '$lib/api/endpoints/anime';
import type { TrendingAnime } from '$lib/api/schemas/anime';
import { currentSeason, SEASONS, type Season } from '$lib/domain/season';

const EMPTY: TrendingAnime[] = [];

export const load: PageServerLoad = async ({ url, fetch }) => {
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
		const res = await getTrending(
			{ fetch },
			{ sort: 'POPULARITY_DESC', season, seasonYear: year, page, perPage: 24 }
		);
		return { season, year, page, items: res.items, hasMore: res.hasMore };
	} catch {
		return { season, year, page, items: EMPTY, hasMore: false };
	}
};
