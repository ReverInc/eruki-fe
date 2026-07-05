import { describe, expect, it } from 'vitest';
import { currentSeason } from './season';

describe('currentSeason', () => {
	it.each([
		[new Date(2026, 6, 4), { season: 'SUMMER', year: 2026 }],
		[new Date(2026, 11, 15), { season: 'WINTER', year: 2027 }],
		[new Date(2026, 0, 10), { season: 'WINTER', year: 2026 }],
		[new Date(2026, 2, 1), { season: 'SPRING', year: 2026 }],
		[new Date(2026, 8, 30), { season: 'FALL', year: 2026 }]
	])('%s -> %o', (date, expected) => expect(currentSeason(date)).toEqual(expected));
});
