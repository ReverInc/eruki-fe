import { describe, expect, it } from 'vitest';
import type { TitleUpdate } from '#lib/api/schemas/anime.ts';
import {
	continueEntries,
	formatClock,
	isNearEnd,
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
	it('zero in the closing credits', () => expect(resumePoint({ progressSec: 1290, durationSec: 1400, completed: false })).toBe(0));
	it('rewinds 3s otherwise', () => expect(resumePoint({ progressSec: 500, durationSec: 1400, completed: false })).toBe(497));
	it('works without duration', () => expect(resumePoint({ progressSec: 500, durationSec: null, completed: false })).toBe(497));
});

describe('isNearEnd', () => {
	it.each([
		['the last two minutes of a normal episode', 1320, 1440, true],
		['just before them', 1319, 1440, false],
		['a tenth of a short episode, not two minutes', 330, 420, false],
		['one twentieth of a long one', 5131, 5400, true],
		['an unknown length', 1400, null, false]
	])('%s', (_, progressSec, durationSec, expected) => expect(isNearEnd({ progressSec, durationSec })).toBe(expected));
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
	const updates = (...rows: Partial<TitleUpdate>[]) =>
		new Map(rows.map((r) => [r.id!, { status: 'FINISHED', aired: 12, airedAt: null, coverColor: null, bannerImage: null, sequel: null, ...r } as TitleUpdate]));
	const season2 = (over = {}) => ({
		id: 9, title: { romaji: 'X 2', english: 'X Season 2', native: null }, coverImage: 'c2', coverColor: '#222222', bannerImage: 'b2', aired: 12, nextAiringEpisode: null, ...over
	});

	it('keeps an unfinished episode as it is, with the art the catalogue has', () => {
		const [card] = continueEntries([h({})], updates({ id: 1, bannerImage: 'b', coverColor: '#111111' }), [], now);
		expect(card).toMatchObject({ animeId: 1, episodeNumber: 3, progressSec: 600, cue: null, bannerImage: 'b', coverColor: '#111111' });
	});

	it('offers the next episode of an older title, where the last one was finished', () => {
		const out = continueEntries([h({ animeId: 2, completed: true, watchedAt: '2026-12-10T00:00:00Z' }), h({ animeId: 1, watchedAt: '2026-12-05T00:00:00Z' })], updates({ id: 2, aired: 37 }), [], now);
		expect(out.map((e) => [e.animeId, e.episodeNumber, e.cue])).toEqual([[2, 4, 'Next episode'], [1, 3, null]]);
		expect(out[0]).toMatchObject({ progressSec: 0, durationSec: null, completed: false });
	});

	it('calls an episode new only when it aired after the last visit, and moves it up', () => {
		const history = [h({ animeId: 1, watchedAt: '2026-12-15T00:00:00Z' }), h({ animeId: 2, episodeNumber: 10, completed: true, watchedAt: '2026-12-01T00:00:00Z' })];
		const cue = (aired: number, airedAt: string) => continueEntries(history, updates({ id: 2, status: 'RELEASING', aired, airedAt: at(airedAt) }), [], now).map((e) => [e.animeId, e.cue]);
		expect(cue(11, '2026-12-18T00:00:00Z')).toEqual([[2, 'New episode'], [1, null]]);
		expect(cue(12, '2026-12-18T00:00:00Z')).toEqual([[2, '2 new episodes'], [1, null]]);
		expect(cue(40, '2026-12-18T00:00:00Z')).toEqual([[1, null], [2, 'Next episode']]);
		expect(cue(11, '2026-11-20T00:00:00Z')).toEqual([[1, null], [2, 'Next episode']]);
	});

	it('drops a title that is caught up and has nothing after it', () => {
		expect(continueEntries([h({ episodeNumber: 12, completed: true })], updates({ id: 1 }), [], now)).toEqual([]);
	});

	it('hands over to the next season after the last episode', () => {
		const [card] = continueEntries([h({ episodeNumber: 12, completed: true, category: 'dub' })], updates({ id: 1, sequel: season2() }), [], now);
		expect(card).toMatchObject({ historyId: 1, animeId: 9, episodeNumber: 1, title: 'X Season 2', coverImage: 'c2', bannerImage: 'b2', coverColor: '#222222', category: 'dub', cue: 'Next season' });
	});

	it('waits for the next season to air, and stays quiet once it is in history', () => {
		const done = h({ episodeNumber: 12, completed: true });
		expect(continueEntries([done], updates({ id: 1, sequel: season2({ aired: 0 }) }), [], now)).toEqual([]);
		const started = continueEntries([h({ animeId: 9, episodeNumber: 2 }), done], updates({ id: 1, sequel: season2() }), [], now);
		expect(started.map((e) => [e.animeId, e.episodeNumber])).toEqual([[9, 2]]);
	});

	it('offers a season once when two titles lead to it', () => {
		const done = (animeId: number) => h({ animeId, episodeNumber: 12, completed: true });
		expect(continueEntries([done(1), done(2)], updates({ id: 1, sequel: season2() }, { id: 2, sequel: season2() }), [], now)).toHaveLength(1);
	});

	it('leaves out a title taken off the rail, and does not offer it again as what follows another', () => {
		const second = continueEntries([h({ animeId: 9, hidden: true }), h({ episodeNumber: 12, completed: true })], updates({ id: 1, sequel: season2() }), [], now);
		expect(second).toEqual([]);
		expect(continueEntries([h({ completed: true, hidden: true })], updates({ id: 1 }), [], now)).toEqual([]);
	});

	it('goes by recent airings for a title the catalogue has not answered for', () => {
		const airing = (episode: number, iso: string) => ({ anime: { id: 2 }, episode, airingAt: at(iso) });
		const out = (...aired: ReturnType<typeof airing>[]) => continueEntries([h({ animeId: 2, episodeNumber: 10, completed: true })], new Map(), aired, now).map((e) => [e.episodeNumber, e.cue]);
		expect(out(airing(11, '2026-12-20T00:00:00Z'))).toEqual([[11, 'New episode']]);
		expect(out(airing(10, '2026-12-10T00:00:00Z'), airing(11, '2026-12-28T00:00:00Z'))).toEqual([]);
	});
});
