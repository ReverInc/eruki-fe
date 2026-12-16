export const SEASONS = ['WINTER', 'SPRING', 'SUMMER', 'FALL'] as const;
export type Season = (typeof SEASONS)[number];

/**
 * The broadcast season a date falls in, by calendar quarter: January to March
 * is WINTER, April to June SPRING, July to September SUMMER, October to
 * December FALL, all of the same year. That is how AniList files shows, so
 * December is FALL of its own year, not WINTER of the next (which listed shows
 * that hadn't started yet). Read in UTC, matching the API's own default.
 */
export function currentSeason(date: Date): { season: Season; year: number } {
	return { season: SEASONS[Math.floor(date.getUTCMonth() / 3)]!, year: date.getUTCFullYear() };
}

/** "Fall 2026" */
export function seasonLabel(s: { season: Season; year: number }): string {
	return `${s.season[0]}${s.season.slice(1).toLowerCase()} ${s.year}`;
}
