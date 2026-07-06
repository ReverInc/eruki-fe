import type { PageServerLoad } from './$types';
import { getSchedule, getTrending } from '$lib/api/endpoints/anime';
import { dayWindow } from '$lib/domain/airing';
import type { ScheduleItem, TrendingAnime } from '$lib/api/schemas/anime';

const EMPTY: TrendingAnime[] = [];

function settled<T>(r: PromiseSettledResult<T>, fallback: T): T {
	return r.status === 'fulfilled' ? r.value : fallback;
}

export const load: PageServerLoad = async ({ fetch }) => {
	const ctx = { fetch };
	// Day-aligned so the window is stable within a day and the API's schedule
	// cache (keyed on from/to) actually hits instead of missing on every request.
	const { from } = dayWindow(new Date());
	const [hero, newest, topAiring, upcoming, justFinished, topMovies, schedule] =
		await Promise.allSettled([
			getTrending(ctx, { sort: 'TRENDING_DESC', perPage: 8 }),
			getTrending(ctx, { sort: 'START_DATE_DESC', status: 'RELEASING', perPage: 12 }),
			getTrending(ctx, { sort: 'POPULARITY_DESC', status: 'RELEASING', perPage: 10 }),
			getTrending(ctx, { sort: 'POPULARITY_DESC', status: 'NOT_YET_RELEASED', perPage: 10 }),
			getTrending(ctx, { sort: 'END_DATE_DESC', status: 'FINISHED', perPage: 10 }),
			getTrending(ctx, { sort: 'SCORE_DESC', format: 'MOVIE', perPage: 10 }),
			getSchedule(ctx, from, from + 7 * 86400)
		]);
	return {
		hero: settled(hero, { items: EMPTY, hasMore: false }).items,
		newest: settled(newest, { items: EMPTY, hasMore: false }),
		topAiring: settled(topAiring, { items: EMPTY, hasMore: false }).items,
		upcoming: settled(upcoming, { items: EMPTY, hasMore: false }).items,
		justFinished: settled(justFinished, { items: EMPTY, hasMore: false }).items,
		topMovies: settled(topMovies, { items: EMPTY, hasMore: false }).items,
		schedule: settled(schedule, { items: [] as ScheduleItem[] }).items
	};
};
