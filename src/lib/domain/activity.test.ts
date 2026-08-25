import { describe, expect, it } from 'vitest';
import { summarizeActivity } from './activity';
import type { HistoryEntry } from './progress';

const entry = (over: Partial<HistoryEntry>): HistoryEntry => ({
	animeId: 1, episodeNumber: 1, progressSec: 100, durationSec: 1400, completed: false,
	category: 'sub', watchedAt: '2026-07-01T00:00:00Z', title: 'X', coverImage: null, ...over,
});

describe('summarizeActivity', () => {
	it('is all zeroes for no history', () => {
		expect(summarizeActivity([])).toEqual({ episodes: 0, inProgress: 0, finished: 0 });
	});

	it('counts distinct anime+episode pairs, not rows', () => {
		const summary = summarizeActivity([
			entry({ animeId: 1, episodeNumber: 3 }),
			entry({ animeId: 1, episodeNumber: 3 }),
			entry({ animeId: 2, episodeNumber: 3 })
		]);
		expect(summary.episodes).toBe(2);
	});

	it('separates finished episodes from in-progress anime', () => {
		const summary = summarizeActivity([
			entry({ animeId: 1, episodeNumber: 1, completed: true }),
			entry({ animeId: 1, episodeNumber: 2, completed: false }),
			entry({ animeId: 2, episodeNumber: 1, completed: true })
		]);
		expect(summary.finished).toBe(2);
		expect(summary.inProgress).toBe(1);
	});

	it('does not count an anime as in progress when every episode is completed', () => {
		const summary = summarizeActivity([
			entry({ animeId: 7, episodeNumber: 1, completed: true }),
			entry({ animeId: 7, episodeNumber: 2, completed: true })
		]);
		expect(summary.inProgress).toBe(0);
		expect(summary.finished).toBe(2);
	});
});
