import { describe, expect, it } from 'vitest';
import { browseHref, browseLabels, defaultSort, isFirstSeasonsOnly, readBrowse, stepSeason, type Browse } from './browse.ts';

const NOW = new Date('2026-12-22T00:00:00Z');
const read = (qs: string) => readBrowse(new URLSearchParams(qs), NOW);

describe('readBrowse', () => {
	it('reads every filter', () => {
		expect(read('q=%20frieren%20&genre=Mecha&tag=Time+Loop&season=FALL&year=2027&sort=SCORE_DESC&page=3')).toEqual({
			q: 'frieren', genre: 'Mecha', tag: 'Time Loop', season: 'FALL', year: 2027, sort: 'SCORE_DESC', page: 3
		});
	});
	it.each(['genre=Hentai', 'season=AUTUMN', 'year=1900', 'year=2028', 'year=x', 'sort=DROP', 'page=0', 'page=1.5', 'q=%20', 'tag='])(
		'drops %s',
		(qs) => expect(Object.values(read(qs)).filter((v) => v !== undefined)).toEqual([])
	);
	it('has nothing to match without a query', () => expect(read('sort=SEARCH_MATCH').sort).toBeUndefined());
});

describe('browseHref', () => {
	it('round-trips through readBrowse and leaves the default sort out', () => {
		const b: Browse = { q: 'a&b', tag: 'Found Family', year: 2019, sort: 'SEARCH_MATCH' };
		const href = browseHref(b);
		expect(href).toBe('/search?q=a%26b&tag=Found+Family&year=2019');
		expect(read(href.split('?')[1]!)).toMatchObject({ q: 'a&b', tag: 'Found Family', year: 2019 });
	});
	it('is the bare page with no filters', () => expect(browseHref({ q: undefined })).toBe('/search'));
});

it('defaultSort ranks by match, then popularity, then what is trending', () => {
	expect([defaultSort({ q: 'x', genre: 'Mecha' }), defaultSort({ genre: 'Mecha' }), defaultSort({})]).toEqual([
		'SEARCH_MATCH', 'POPULARITY_DESC', 'TRENDING_DESC'
	]);
});

it('isFirstSeasonsOnly holds for a genre or theme alone', () => {
	expect([{ genre: 'Mecha' }, { tag: 'Space' }].map((b) => isFirstSeasonsOnly(b as Browse))).toEqual([true, true]);
	expect([{}, { tag: 'Space', q: 'x' }, { tag: 'Space', year: 2009 }, { season: 'FALL' }].map((b) => isFirstSeasonsOnly(b as Browse))).toEqual([false, false, false, false]);
});

it('browseLabels names the query first and joins a season with its year', () => {
	expect(browseLabels({ q: 'x', genre: 'Mecha', tag: 'Space', season: 'SPRING', year: 2009 })).toEqual(['“x”', 'Space', 'Mecha', 'Spring 2009']);
	expect(browseLabels({ season: 'SPRING' })).toEqual(['Spring']);
	expect(browseLabels({ year: 2009 })).toEqual(['2009']);
	expect(browseLabels({})).toEqual([]);
});

it('stepSeason crosses the year and stops at the ends', () => {
	expect(stepSeason({ season: 'FALL', year: 2026 }, 1, NOW)).toEqual({ season: 'WINTER', year: 2027 });
	expect(stepSeason({ season: 'WINTER', year: 2026 }, -1, NOW)).toEqual({ season: 'FALL', year: 2025 });
	expect(stepSeason({ season: 'FALL', year: 2027 }, 1, NOW)).toBeNull();
	expect(stepSeason({ season: 'WINTER', year: 1963 }, -1, NOW)).toBeNull();
});
