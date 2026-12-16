import { beforeEach, describe, expect, it } from 'vitest';
import type { HistoryEntry } from '#lib/domain/progress.ts';
import { readLocalHistory } from './local-history';
import { recordProgress } from './history-service';

const entry = (over: Partial<HistoryEntry>): HistoryEntry => ({
	animeId: 1, episodeNumber: 1, progressSec: 100, durationSec: 1400, completed: false,
	category: 'sub', watchedAt: '2026-07-01T00:00:00Z', title: 'X', coverImage: null, ...over,
});

class MemStorage {
	private m = new Map<string, string>();
	getItem(k: string) { return this.m.get(k) ?? null; }
	setItem(k: string, v: string) { this.m.set(k, v); }
	removeItem(k: string) { this.m.delete(k); }
}

beforeEach(() => {
	(globalThis as Record<string, unknown>).localStorage = new MemStorage();
});

describe('recordProgress', () => {
	it('writes to local history', () => {
		recordProgress(entry({ animeId: 7 }));
		expect(readLocalHistory().map((e) => e.animeId)).toEqual([7]);
	});

	it('floors the position and duration', () => {
		recordProgress(entry({ progressSec: 452.87, durationSec: 1446.95 }));
		expect(readLocalHistory()[0]).toMatchObject({ progressSec: 452, durationSec: 1446 });
	});

	it('clamps a position past the duration', () => {
		recordProgress(entry({ progressSec: 5000, durationSec: 1447 }));
		expect(readLocalHistory()[0].progressSec).toBe(1447);
	});

	// tryembed posts duration 0 before its metadata loads.
	it('stores a zero duration as unknown', () => {
		recordProgress(entry({ progressSec: 0, durationSec: 0 }));
		expect(readLocalHistory()[0].durationSec).toBeNull();
	});

	it('drops an implausible or non-finite position', () => {
		recordProgress(entry({ progressSec: 90_000, durationSec: null }));
		recordProgress(entry({ progressSec: Number.NaN }));
		expect(readLocalHistory()).toEqual([]);
	});
});
