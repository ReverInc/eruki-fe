import type { PageServerLoad } from './$types';
import { getSchedule, getSeasonal, getTrending } from '#lib/api/endpoints/anime.ts';
import { latestWindow, newestFirst } from '#lib/domain/airing.ts';
import { currentSeason } from '#lib/domain/season.ts';
import type { Anime, ScheduleItem } from '#lib/api/schemas/anime.ts';

const EMPTY_ANIME: Anime[] = [];
const EMPTY_SCHEDULE: ScheduleItem[] = [];

const LATEST_LIMIT = 15;
const LATEST_DAYS = 7;
// Matched to LATEST_LIMIT so the sidebar column ends level with the grid.
const SEASONAL_LIMIT = 15;
const LATEST_FALLBACK_DAYS = 14;

function settled<T>(r: PromiseSettledResult<T>, fallback: T): T {
	return r.status === 'fulfilled' ? r.value : fallback;
}

/**
 * Continue Watching is per-user and is fetched client-side once the session
 * resolves, so nothing here depends on a cookie and the whole payload stays
 * cacheable.
 */
export const load: PageServerLoad = async ({ fetch }) => {
	const ctx = { fetch };
	const now = new Date();
	const season = currentSeason(now);

	// Hour-aligned windows so the API's from/to cache key is stable.
	const latest = latestWindow(now, LATEST_DAYS);
	const week = { from: latest.to, to: latest.to + 7 * 86400 };

	const [hero, latestAirings, weekly, seasonal] = await Promise.allSettled([
		getTrending(ctx, { perPage: 10 }),
		getSchedule(ctx, latest.from, latest.to),
		getSchedule(ctx, week.from, week.to),
		getSeasonal(ctx, { season: season.season, year: season.year, perPage: SEASONAL_LIMIT })
	]);

	let latestItems = settled(latestAirings, { items: EMPTY_SCHEDULE }).items;
	// A fixed one-step widening, not an expanding search. On a live sample the
	// 7-day window already held 128 airings against a 15-item rail, so this is a
	// floor for an unusually quiet stretch rather than a normal path.
	if (latestItems.length < LATEST_LIMIT) {
		const wider = latestWindow(now, LATEST_FALLBACK_DAYS);
		const retry = await getSchedule(ctx, wider.from, wider.to).catch(() => ({
			items: EMPTY_SCHEDULE
		}));
		if (retry.items.length > latestItems.length) latestItems = retry.items;
	}

	return {
		hero: settled(hero, { items: EMPTY_ANIME, pageInfo: { page: 1, perPage: 10, hasNextPage: false } })
			.items,
		latest: newestFirst(latestItems, LATEST_LIMIT),
		schedule: settled(weekly, { items: EMPTY_SCHEDULE }).items,
		seasonal: settled(seasonal, {
			items: EMPTY_ANIME,
			pageInfo: { page: 1, perPage: SEASONAL_LIMIT, hasNextPage: false }
		}).items,
		season
	};
};
