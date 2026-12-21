import { describe, expect, it } from 'vitest';
import { airedDate, airedOnly, autoView, episodeCount, episodeRanges, isUpcoming, prevNext, rangeForEpisode } from './episodes';

describe('episodeRanges', () => {
	it('empty for zero or negative', () => {
		expect(episodeRanges(0)).toEqual([]);
		expect(episodeRanges(-5)).toEqual([]);
	});
	it('single range when count <= size', () =>
		expect(episodeRanges(37)).toEqual([{ start: 1, end: 37, label: '1–37' }]));
	it('buckets of 100 with remainder', () => {
		const r = episodeRanges(201);
		expect(r).toHaveLength(3);
		expect(r[0]).toEqual({ start: 1, end: 100, label: '1–100' });
		expect(r[2]).toEqual({ start: 201, end: 201, label: '201' });
	});
	it('custom size', () =>
		expect(episodeRanges(30, 12).map((r) => r.label)).toEqual(['1–12', '13–24', '25–30']));
});

describe('rangeForEpisode', () => {
	const ranges = episodeRanges(250);
	it('finds containing bucket', () => expect(rangeForEpisode(ranges, 150)?.label).toBe('101–200'));
	it('null when outside', () => expect(rangeForEpisode(ranges, 999)).toBeNull());
});

describe('autoView', () => {
	const titled = (n: number) => Array.from({ length: n }, (_, i) => ({ number: i + 1, title: `Ep ${i + 1}` }));
	const untitled = (n: number) => Array.from({ length: n }, (_, i) => ({ number: i + 1, title: '' }));
	it('rows for short titled lists', () => expect(autoView(titled(24))).toBe('rows'));
	it('rows up to 50 titled episodes', () => expect(autoView(titled(50))).toBe('rows'));
	it('grid past 50 even when titled', () => expect(autoView(titled(51))).toBe('grid'));
	it('grid when mostly untitled', () => expect(autoView(untitled(40))).toBe('grid'));
	it('rows for empty list', () => expect(autoView([])).toBe('rows'));

	// `/api/anime/:id/episodes` returns `title: null` for placeholder rows on a
	// `mixed` or `synthesized` list, which is the common case for an airing show.
	it('treats a null title as untitled rather than throwing', () => {
		const rows = Array.from({ length: 10 }, (_, i) => ({ number: i + 1, title: null }));
		expect(autoView(rows)).toBe('grid');
	});

	it('counts only real titles when null rows are interleaved', () => {
		const rows = [
			{ number: 1, title: 'Rebirth' },
			{ number: 2, title: null },
			{ number: 3, title: null },
			{ number: 4, title: null }
		];
		expect(autoView(rows)).toBe('grid');
	});

	it('keeps rows when titled entries still outnumber placeholders', () => {
		const rows = [
			{ number: 1, title: 'Rebirth' },
			{ number: 2, title: 'Confrontation' },
			{ number: 3, title: 'Dealings' },
			{ number: 4, title: null }
		];
		expect(autoView(rows)).toBe('rows');
	});
});

describe('prevNext', () => {
	const eps = [{ number: 1 }, { number: 2 }, { number: 4 }];
	it('middle', () => expect(prevNext(eps, 2)).toEqual({ prev: 1, next: 4 }));
	it('first has no prev', () => expect(prevNext(eps, 1)).toEqual({ prev: null, next: 2 }));
	it('last has no next', () => expect(prevNext(eps, 4)).toEqual({ prev: 2, next: null }));
	it('unknown current', () => expect(prevNext(eps, 3)).toEqual({ prev: null, next: null }));
});

describe('airedDate', () => {
	const nb = (text: string) => text.replaceAll(' ', '\u00a0');

	it('keeps only the calendar date from a full ISO timestamp', () => {
		expect(airedDate('2006-10-04T00:00:00+00:00')).toBe(nb('4 Oct 2006'));
	});

	it('formats a bare date', () => {
		expect(airedDate('2026-07-05')).toBe(nb('5 Jul 2026'));
	});

	it('reads the date off the string rather than through a Date, so no timezone shifts it', () => {
		expect(airedDate('2006-10-04T00:00:00+00:00')).toBe(nb('4 Oct 2006'));
		expect(airedDate('2006-01-01T00:00:00+00:00')).toBe(nb('1 Jan 2006'));
		expect(airedDate('2006-12-31T23:59:00+09:00')).toBe(nb('31 Dec 2006'));
	});

	it('returns null for an impossible month or day', () => {
		expect(airedDate('2026-13-05')).toBeNull();
		expect(airedDate('2026-02-00')).toBeNull();
	});

	it('keeps day, month and year on one line', () => {
		expect(airedDate('2026-12-20')).not.toContain(' ');
	});

	it('returns null for a placeholder row with no air date', () => {
		expect(airedDate(null)).toBeNull();
		expect(airedDate(undefined)).toBeNull();
	});

	it('returns null for something that is not a date', () => {
		expect(airedDate('soon')).toBeNull();
	});
});

describe('isUpcoming', () => {
	it("trusts the API's hasAired flag", () => {
		expect(isUpcoming({ number: 3, hasAired: false }, null)).toBe(true);
		expect(isUpcoming({ number: 9, hasAired: true }, { episode: 5 })).toBe(false);
	});

	it('falls back to the next scheduled episode', () => {
		expect(isUpcoming({ number: 5 }, { episode: 5 })).toBe(true);
		expect(isUpcoming({ number: 4 }, { episode: 5 })).toBe(false);
		expect(isUpcoming({ number: 40 }, null)).toBe(false);
	});
});

describe('airedOnly', () => {
	it('drops upcoming episodes', () => {
		const eps = [{ number: 1 }, { number: 2 }, { number: 3, hasAired: false }];
		expect(airedOnly(eps, null).map((e) => e.number)).toEqual([1, 2]);
	});
});

describe('episodeCount', () => {
	it('says 1 ep in the singular', () => expect(episodeCount(1)).toBe('1 ep'));
	it('pluralises everything else', () => {
		expect(episodeCount(0)).toBe('0 eps');
		expect(episodeCount(12)).toBe('12 eps');
	});
	it('groups thousands', () => expect(episodeCount(1150)).toBe('1,150 eps'));
});
