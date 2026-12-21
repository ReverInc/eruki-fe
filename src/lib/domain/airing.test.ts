import { describe, expect, it } from 'vitest';
import { dayWindow, formatAbsolute, formatAgo, formatCountdown, formatDay, formatDayTime, formatDayTimeZone, groupByHour, latestWindow, newestFirst, zoneLabel } from './airing';

const local = (h: number, min = 0) => Math.floor(new Date(2026, 6, 10, h, min).getTime() / 1000);

describe('formatCountdown', () => {
  it.each([
    [((2 * 24 + 4) * 3600 + 120) * 1000, '2d 4h'],
    [(4 * 3600 + 12 * 60) * 1000, '4h 12m'],
    [12 * 60 * 1000, '12m'],
    [30 * 1000, 'now'],
    [-5000, 'now'],
  ])('%s ms -> %s', (ms, out) => expect(formatCountdown(ms as number)).toBe(out));
});

describe('formatAbsolute', () => {
  it('formats local datetime', () => expect(formatAbsolute(local(21, 0))).toBe('Fri, Jul 10, 21:00'));
});

describe('groupByHour', () => {
  it('sorts and groups by local hour', () => {
    const items = [
      { airingAt: local(21, 30), id: 'b' },
      { airingAt: local(5, 10), id: 'a' },
      { airingAt: local(21, 0), id: 'c' },
    ];
    const groups = groupByHour(items);
    expect(groups.map((g) => g.hourLabel)).toEqual(['05:00', '21:00']);
    expect(groups[1].items.map((i) => i.id)).toEqual(['c', 'b']);
  });
});

describe('dayWindow', () => {
  it('spans local midnight to midnight', () => {
    const { from, to } = dayWindow(new Date(2026, 6, 10, 15, 30));
    expect(from).toBe(Math.floor(new Date(2026, 6, 10, 0, 0, 0).getTime() / 1000));
    expect(to).toBe(Math.floor(new Date(2026, 6, 11, 0, 0, 0).getTime() / 1000));
  });
});

describe('latestWindow', () => {
	it('ends at the current hour and reaches back the requested days', () => {
		const now = new Date('2026-08-22T14:37:12Z');
		const { from, to } = latestWindow(now, 7);
		expect(to).toBe(Math.floor(new Date('2026-08-22T14:00:00Z').getTime() / 1000));
		expect(to - from).toBe(7 * 86400);
	});

	it('is hour-aligned so the API cache key is stable within the hour', () => {
		const a = latestWindow(new Date('2026-08-22T14:00:01Z'), 7);
		const b = latestWindow(new Date('2026-08-22T14:59:59Z'), 7);
		expect(a).toEqual(b);
	});

	it('widens to the fallback window without moving the end', () => {
		const now = new Date('2026-08-22T14:37:12Z');
		expect(latestWindow(now, 14).to).toBe(latestWindow(now, 7).to);
		expect(latestWindow(now, 14).to - latestWindow(now, 14).from).toBe(14 * 86400);
	});
});

describe('newestFirst', () => {
	const items = [
		{ airingAt: 300, id: 'c' },
		{ airingAt: 100, id: 'a' },
		{ airingAt: 200, id: 'b' }
	];

	it('sorts descending and slices to the limit', () => {
		expect(newestFirst(items, 2).map((i) => i.id)).toEqual(['c', 'b']);
	});

	it('returns everything when the limit exceeds the input', () => {
		expect(newestFirst(items, 10)).toHaveLength(3);
	});

	it('does not mutate the input', () => {
		newestFirst(items, 2);
		expect(items.map((i) => i.id)).toEqual(['c', 'a', 'b']);
	});
});

describe('formatAgo', () => {
	const now = Date.UTC(2026, 11, 16, 12, 0, 0);
	const at = (ms: number) => (now - ms) / 1000;
	it.each([
		[at(20_000), 'just now'],
		[at(14 * 60_000), '14m ago'],
		[at(14 * 3_600_000), '14h ago'],
		[at(25 * 3_600_000), '1 day ago'],
		[at(3 * 86_400_000), '3 days ago'],
		[at(6 * 86_400_000), '6 days ago']
	])('%s -> %s', (sec, label) => expect(formatAgo(sec, now)).toBe(label));

	// Local noon, so the runner's zone never moves the day.
	it('shows the date from a week back, day first and on one line', () => {
		expect(formatAgo(at(7 * 86_400_000), now)).toMatch(/^\d{1,2}\u00a0Dec$/);
		expect(formatAgo(new Date(2026, 7, 12, 12).getTime() / 1000, now)).toBe('12\u00a0Aug');
	});

	it('adds the year when it is not the year of now', () => {
		expect(formatAgo(new Date(2025, 7, 12, 12).getTime() / 1000, now)).toBe('12\u00a0Aug\u00a02025');
	});
});

describe('formatDay and formatDayTime', () => {
	// Asserted on shape only: the runner's zone decides the date and hour.
	const t = Date.UTC(2026, 11, 22, 12, 0) / 1000;
	it('reads weekday, day and month without a comma', () => {
		expect(formatDay(t)).toMatch(/^(Mon|Tue|Wed)\u00a0\d{1,2}\u00a0Dec$/);
	});
	it('adds a 24-hour time', () => {
		expect(formatDayTime(t)).toMatch(/^\w{3}\u00a0\d{1,2}\u00a0Dec, \d{2}:\d{2}$/);
	});
	it('keeps the time with its zone', () => {
		expect(formatDayTimeZone(t)).toMatch(/^\w{3}\u00a0\d{1,2}\u00a0Dec, \d{2}:\d{2}\u00a0GMT/);
	});
});

describe('zoneLabel', () => {
	it('names the zone as a GMT offset', () => {
		expect(zoneLabel()).toMatch(/^GMT([+-]\d{1,2}(:\d{2})?)?$/);
	});
});
