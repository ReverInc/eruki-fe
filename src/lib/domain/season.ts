export const SEASONS = ['WINTER', 'SPRING', 'SUMMER', 'FALL'] as const;
export type Season = (typeof SEASONS)[number];

export function currentSeason(date: Date): { season: Season; year: number } {
	const month = date.getMonth();
	const year = date.getFullYear();

	if (month === 11) return { season: 'WINTER', year: year + 1 };
	if (month <= 1) return { season: 'WINTER', year };
	if (month <= 4) return { season: 'SPRING', year };
	if (month <= 7) return { season: 'SUMMER', year };
	return { season: 'FALL', year };
}
