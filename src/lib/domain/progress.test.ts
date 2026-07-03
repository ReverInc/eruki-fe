import { describe, expect, it } from 'vitest';
import { formatClock, mergeHistory, progressFraction, resumePoint, type HistoryEntry } from './progress';

const entry = (over: Partial<HistoryEntry>): HistoryEntry => ({
	animeId: 1, episodeNumber: 1, progressSec: 100, durationSec: 1400, completed: false,
	category: 'sub', watchedAt: '2026-07-01T00:00:00Z', title: 'X', coverImage: null, ...over,
});

describe('mergeHistory', () => {
	it('dedupes per anime, newest wins', () => {
		const local = [entry({ animeId: 1, watchedAt: '2026-07-02T00:00:00Z', episodeNumber: 5 })];
		const remote = [entry({ animeId: 1, watchedAt: '2026-07-01T00:00:00Z', episodeNumber: 4 })];
		const merged = mergeHistory(local, remote);
		expect(merged).toHaveLength(1);
		expect(merged[0].episodeNumber).toBe(5);
	});
	it('tie prefers remote', () => {
		const t = '2026-07-01T00:00:00Z';
		const merged = mergeHistory([entry({ episodeNumber: 1, watchedAt: t })], [entry({ episodeNumber: 2, watchedAt: t })]);
		expect(merged[0].episodeNumber).toBe(2);
	});
	it('sorts newest first across animes', () => {
		const merged = mergeHistory(
			[entry({ animeId: 1, watchedAt: '2026-06-01T00:00:00Z' })],
			[entry({ animeId: 2, watchedAt: '2026-07-01T00:00:00Z' })]
		);
		expect(merged.map((e) => e.animeId)).toEqual([2, 1]);
	});
});

describe('resumePoint', () => {
	it('zero when completed', () => expect(resumePoint({ progressSec: 500, durationSec: 1400, completed: true })).toBe(0));
	it('zero under 15s', () => expect(resumePoint({ progressSec: 10, durationSec: 1400, completed: false })).toBe(0));
	it('zero near the end (last 60s)', () => expect(resumePoint({ progressSec: 1370, durationSec: 1400, completed: false })).toBe(0));
	it('rewinds 3s otherwise', () => expect(resumePoint({ progressSec: 500, durationSec: 1400, completed: false })).toBe(497));
	it('works without duration', () => expect(resumePoint({ progressSec: 500, durationSec: null, completed: false })).toBe(497));
});

describe('formatClock', () => {
	it.each([
		[7, '0:07'], [175, '2:55'], [3775, '1:02:55'], [-3, '0:00'], [59.9, '0:59'],
	])('%s -> %s', (sec, out) => expect(formatClock(sec as number)).toBe(out));
});

describe('progressFraction', () => {
	it('pads both sides', () => expect(progressFraction(175, 1376)).toBe('02:55/22:56'));
	it('hour-long durations', () => expect(progressFraction(3775, 5400)).toBe('1:02:55/1:30:00'));
	it('null duration', () => expect(progressFraction(175, null)).toBe('02:55'));
});
