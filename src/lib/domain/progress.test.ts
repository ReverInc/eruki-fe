import { describe, expect, it } from 'vitest';
import {
	continueEntries,
	formatClock,
	nextUp,
	progressFraction,
	resumePoint,
	timeLeft,
	watchedShare,
	sanitizeDuration,
	sanitizePosition
} from './progress';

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

describe('sanitizeDuration', () => {
	// Observed live: tryembed posts duration 0 before metadata loads.
	it('treats a zero duration as unknown', () => {
		expect(sanitizeDuration(0)).toBeNull();
	});

	it('treats a negative or non-finite duration as unknown', () => {
		expect(sanitizeDuration(-1)).toBeNull();
		expect(sanitizeDuration(Number.NaN)).toBeNull();
		expect(sanitizeDuration(Number.POSITIVE_INFINITY)).toBeNull();
	});

	it('passes null and undefined through', () => {
		expect(sanitizeDuration(null)).toBeNull();
		expect(sanitizeDuration(undefined)).toBeNull();
	});

	it('floors a real duration', () => {
		expect(sanitizeDuration(1446.95)).toBe(1446);
	});
});

describe('sanitizePosition', () => {
	it('floors a fractional position', () => {
		expect(sanitizePosition(452.87, 1447)).toBe(452);
	});

	it('clamps to the duration when one is known', () => {
		expect(sanitizePosition(5000, 1447)).toBe(1447);
	});

	it('leaves a position alone when no duration is known', () => {
		expect(sanitizePosition(5000, null)).toBe(5000);
	});

	it('rejects a position past a day', () => {
		expect(sanitizePosition(90_000, null)).toBeNull();
	});

	it('accepts a long position that the duration clamps back under the bound', () => {
		expect(sanitizePosition(90_000, 1447)).toBe(1447);
	});

	it('rejects a negative or non-finite position', () => {
		expect(sanitizePosition(-1, 1447)).toBeNull();
		expect(sanitizePosition(Number.NaN, 1447)).toBeNull();
	});
});

describe('timeLeft', () => {
	it('rounds the rest up to whole minutes', () =>
		expect(timeLeft({ progressSec: 1000, durationSec: 1440 })).toBe('8 min left'));
	it('is null without a length', () => expect(timeLeft({ progressSec: 10, durationSec: null })).toBeNull());
	it('is null at the end', () => expect(timeLeft({ progressSec: 1440, durationSec: 1440 })).toBeNull());
});

describe('watchedShare', () => {
	it('clamps to 0..1', () => {
		expect(watchedShare({ progressSec: 720, durationSec: 1440 })).toBe(0.5);
		expect(watchedShare({ progressSec: 2000, durationSec: 1440 })).toBe(1);
		expect(watchedShare({ progressSec: 5, durationSec: null })).toBe(0);
	});
});

describe('nextUp', () => {
	it('null without history', () => expect(nextUp(null)).toBeNull());
	it('the episode part way through', () => expect(nextUp({ episodeNumber: 4, completed: false })).toBe(4));
	it('the one after a finished episode', () => expect(nextUp({ episodeNumber: 4, completed: true })).toBe(5));
});

describe('continueEntries', () => {
	const h = (over: Record<string, unknown>) => ({
		animeId: 1, episodeNumber: 3, progressSec: 600, durationSec: 1400, completed: false,
		category: 'sub' as const, watchedAt: '2026-12-01T00:00:00Z', title: 'X', coverImage: null, ...over
	});
	const at = (iso: string) => Date.parse(iso) / 1000;
	const now = at('2026-12-21T00:00:00Z');

	it('keeps unfinished episodes and drops finished ones with nothing new', () => {
		const out = continueEntries([h({ animeId: 1 }), h({ animeId: 2, completed: true })], [], now);
		expect(out.map((e) => [e.animeId, e.newEpisode])).toEqual([[1, false]]);
	});

	it('offers the next episode of a finished one once a later episode has aired', () => {
		const out = continueEntries(
			[h({ animeId: 2, episodeNumber: 10, completed: true, progressSec: 1400 })],
			[{ anime: { id: 2 }, episode: 12, airingAt: at('2026-12-20T00:00:00Z') }, { anime: { id: 2 }, episode: 11, airingAt: at('2026-12-13T00:00:00Z') }],
			now
		);
		expect(out).toHaveLength(1);
		expect(out[0]).toMatchObject({ episodeNumber: 11, progressSec: 0, durationSec: null, completed: false, newEpisode: true });
	});

	it('ignores airings in the future and episodes already watched', () => {
		const out = continueEntries(
			[h({ animeId: 2, episodeNumber: 10, completed: true })],
			[{ anime: { id: 2 }, episode: 10, airingAt: at('2026-12-10T00:00:00Z') }, { anime: { id: 2 }, episode: 11, airingAt: at('2026-12-28T00:00:00Z') }],
			now
		);
		expect(out).toEqual([]);
	});

	it('orders by the later of the last watch and the new airing', () => {
		const out = continueEntries(
			[
				h({ animeId: 1, watchedAt: '2026-12-15T00:00:00Z' }),
				h({ animeId: 2, episodeNumber: 4, completed: true, watchedAt: '2026-12-01T00:00:00Z' })
			],
			[{ anime: { id: 2 }, episode: 5, airingAt: at('2026-12-18T00:00:00Z') }],
			now
		);
		expect(out.map((e) => e.animeId)).toEqual([2, 1]);
	});
});
