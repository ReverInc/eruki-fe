import { describe, expect, it } from 'vitest';
import { currentSeason, seasonLabel } from './season';

describe('currentSeason', () => {
	it.each([
		['2026-07-04T00:00:00Z', { season: 'SUMMER', year: 2026 }],
		['2026-12-15T00:00:00Z', { season: 'FALL', year: 2026 }],
		['2026-01-10T00:00:00Z', { season: 'WINTER', year: 2026 }],
		['2026-03-31T23:00:00Z', { season: 'WINTER', year: 2026 }],
		['2026-04-01T00:00:00Z', { season: 'SPRING', year: 2026 }],
		['2026-09-30T12:00:00Z', { season: 'SUMMER', year: 2026 }],
		['2026-10-01T00:00:00Z', { season: 'FALL', year: 2026 }]
	])('%s -> %o', (iso, expected) => expect(currentSeason(new Date(iso))).toEqual(expected));
});

describe('seasonLabel', () => {
	it('is sentence case', () => expect(seasonLabel({ season: 'FALL', year: 2026 })).toBe('Fall 2026'));
});
