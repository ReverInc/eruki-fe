import { describe, expect, it } from 'vitest';
import { dayWindow, formatAbsolute, formatCountdown, groupByHour } from './airing';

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
