import { describe, expect, it } from 'vitest';
import type { SeriesEntry } from '#lib/api/schemas/anime.ts';
import { aroundCurrent, isSeries, placeInSeries, seriesRows } from './series.ts';

const part = (id: number, over: Partial<SeriesEntry> = {}): SeriesEntry => ({
	id, title: { romaji: `Romaji ${id}`, english: `Season ${id}`, native: null }, coverImage: null, coverColor: null, format: 'TV',
	status: 'FINISHED', season: 'FALL', seasonYear: 2010 + id, episodes: 12, available: true, ...over
});
const film = (id: number) => part(id, { format: 'MOVIE', available: false, seasonYear: null, episodes: null });

describe('seriesRows', () => {
	it('links every title but the current one and a film', () => {
		const rows = seriesRows([part(1), film(2), part(3)], 3, new Set([1]));
		expect(rows.map((r) => [r.href, r.eyebrow, r.meta])).toEqual([
			['/info/1/romaji-1', 'Watched', '2011 · 12 eps'],
			[null, '', 'Movie · not on Eruki'],
			[null, 'You’re here', '2013 · 12 eps']
		]);
	});
	it('says when a season is still to come, and copes with an unknown length', () => {
		const [row] = seriesRows([part(1, { status: 'NOT_YET_RELEASED', episodes: null })], 9, new Set());
		expect(row!.meta).toBe('2011 · Upcoming');
	});
});

it('one season and its film are not a series', () => {
	expect(isSeries([part(1), film(2)])).toBe(false);
	expect(isSeries([part(1), part(2)])).toBe(true);
});

describe('placeInSeries', () => {
	const series = [part(1), film(2), part(3), part(4)];
	it('counts only titles that can be opened', () => expect(placeInSeries(series, 4)).toMatchObject({ part: 3, of: 3, first: { id: 1 } }));
	it('is null for the first season, and with no series', () => {
		expect(placeInSeries(series, 1)).toBeNull();
		expect(placeInSeries([], 1)).toBeNull();
	});
});

describe('aroundCurrent', () => {
	const rows = (at: number) => seriesRows(Array.from({ length: 10 }, (_, i) => part(i + 1)), at, new Set());
	it.each([[1, [1, 2, 3, 4]], [5, [3, 4, 5, 6]], [10, [7, 8, 9, 10]]])('shows part %i with its neighbours', (at, expected) => {
		expect(aroundCurrent(rows(at), 4).map((r) => r.id)).toEqual(expected);
	});
});
