import { beforeEach, describe, expect, it } from 'vitest';
import type { HistoryEntry } from '#lib/domain/progress.ts';
import { readLocalHistory, removeLocalHistory, upsertLocalHistory } from './local-history';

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

describe('local history', () => {
	it('round-trips', () => {
		upsertLocalHistory(entry({ animeId: 7 }));
		expect(readLocalHistory()).toHaveLength(1);
		expect(readLocalHistory()[0].animeId).toBe(7);
	});
	it('replaces same anime, newest first', () => {
		upsertLocalHistory(entry({ animeId: 1, episodeNumber: 1 }));
		upsertLocalHistory(entry({ animeId: 2 }));
		upsertLocalHistory(entry({ animeId: 1, episodeNumber: 3 }));
		const h = readLocalHistory();
		expect(h.map((e) => e.animeId)).toEqual([1, 2]);
		expect(h[0].episodeNumber).toBe(3);
	});
	it('caps at 100', () => {
		for (let i = 0; i < 120; i++) upsertLocalHistory(entry({ animeId: i }));
		expect(readLocalHistory()).toHaveLength(100);
	});
	it('removes', () => {
		upsertLocalHistory(entry({ animeId: 5 }));
		removeLocalHistory(5);
		expect(readLocalHistory()).toEqual([]);
	});
	it('survives corrupt storage', () => {
		localStorage.setItem('eruki:history:v1', '{nope');
		expect(readLocalHistory()).toEqual([]);
	});
	it('is SSR-safe', () => {
		delete (globalThis as Record<string, unknown>).localStorage;
		expect(readLocalHistory()).toEqual([]);
		expect(() => upsertLocalHistory(entry({}))).not.toThrow();
	});
});
