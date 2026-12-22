import { beforeEach, describe, expect, it } from 'vitest';
import type { HistoryEntry } from '#lib/domain/progress.ts';
import {
	clearLocalHistory,
	hideFromContinue,
	importLocalHistory,
	readLocalHistory,
	replaceLocalHistory,
	removeLocalHistory,
	restoreLocalHistory,
	upsertLocalHistory
} from './local-history';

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
	it('reads an episode left in its closing credits as finished', () => {
		upsertLocalHistory(entry({ animeId: 1, progressSec: 1300 }));
		upsertLocalHistory(entry({ animeId: 2, progressSec: 1200 }));
		expect(readLocalHistory().map((e) => [e.animeId, e.completed])).toEqual([[2, false], [1, true]]);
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
	it('restores a removed entry where it was', () => {
		for (const id of [3, 2, 1]) upsertLocalHistory(entry({ animeId: id }));
		const removed = removeLocalHistory(2);
		expect(removed).toEqual({ entry: entry({ animeId: 2 }), index: 1 });
		expect(readLocalHistory().map((e) => e.animeId)).toEqual([1, 3]);
		restoreLocalHistory(removed!.entry, removed!.index);
		expect(readLocalHistory().map((e) => e.animeId)).toEqual([1, 2, 3]);
	});
	it('reports nothing removed for an unknown title', () => {
		expect(removeLocalHistory(9)).toBeUndefined();
	});
	it('restores at the end when the list got shorter', () => {
		for (const id of [3, 2, 1]) upsertLocalHistory(entry({ animeId: id }));
		const removed = removeLocalHistory(3)!;
		removeLocalHistory(1);
		restoreLocalHistory(removed.entry, removed.index);
		expect(readLocalHistory().map((e) => e.animeId)).toEqual([2, 3]);
	});
	it('keeps a newer entry over the one being restored', () => {
		upsertLocalHistory(entry({ animeId: 4, episodeNumber: 1 }));
		const removed = removeLocalHistory(4)!;
		upsertLocalHistory(entry({ animeId: 4, episodeNumber: 2 }));
		restoreLocalHistory(removed.entry, removed.index);
		expect(readLocalHistory().map((e) => e.episodeNumber)).toEqual([2]);
	});
	it('survives corrupt storage', () => {
		localStorage.setItem('eruki:history:v1', '{nope');
		expect(readLocalHistory()).toEqual([]);
	});
	it('clears', () => {
		upsertLocalHistory(entry({ animeId: 5 }));
		clearLocalHistory();
		expect(readLocalHistory()).toEqual([]);
	});
	it('drops invalid entries and keeps the valid ones', () => {
		localStorage.setItem(
			'eruki:history:v1',
			JSON.stringify([entry({ animeId: 1 }), { animeId: 2 }, entry({ animeId: 3, progressSec: null as never }), 'x', entry({ animeId: 4 })])
		);
		expect(readLocalHistory().map((e) => e.animeId)).toEqual([1, 4]);
	});
	it('treats a non-array payload as empty', () => {
		localStorage.setItem('eruki:history:v1', '{"animeId":1}');
		expect(readLocalHistory()).toEqual([]);
	});
	it('never throws when storage is blocked', () => {
		const blocked = {
			getItem() { throw new DOMException('blocked', 'SecurityError'); },
			setItem() { throw new DOMException('blocked', 'SecurityError'); },
			removeItem() { throw new DOMException('blocked', 'SecurityError'); }
		};
		(globalThis as Record<string, unknown>).localStorage = blocked;
		expect(readLocalHistory()).toEqual([]);
		expect(() => upsertLocalHistory(entry({}))).not.toThrow();
		expect(() => removeLocalHistory(1)).not.toThrow();
		expect(() => clearLocalHistory()).not.toThrow();
	});
	it('never throws when the storage getter itself throws', () => {
		Object.defineProperty(globalThis, 'localStorage', {
			configurable: true,
			get() { throw new DOMException('blocked', 'SecurityError'); }
		});
		expect(readLocalHistory()).toEqual([]);
		expect(() => upsertLocalHistory(entry({}))).not.toThrow();
		delete (globalThis as Record<string, unknown>).localStorage;
	});
	it('is SSR-safe', () => {
		delete (globalThis as Record<string, unknown>).localStorage;
		expect(readLocalHistory()).toEqual([]);
		expect(() => upsertLocalHistory(entry({}))).not.toThrow();
	});
});

it('hiding keeps a title in history until it is watched again', () => {
	upsertLocalHistory(entry({ animeId: 1 }));
	hideFromContinue(1);
	expect(readLocalHistory()).toMatchObject([{ animeId: 1, hidden: true }]);
	hideFromContinue(1, false);
	expect(readLocalHistory()[0]!.hidden).toBe(false);
	hideFromContinue(1);
	upsertLocalHistory(entry({ animeId: 1, episodeNumber: 9 }));
	expect(readLocalHistory()[0]!.hidden).toBeUndefined();
});

describe('importing an export file', () => {
	it('adds new titles and keeps the newer copy of a title in both', () => {
		upsertLocalHistory(entry({ animeId: 1, episodeNumber: 5, watchedAt: '2026-08-01T00:00:00Z' }));
		upsertLocalHistory(entry({ animeId: 2, episodeNumber: 1, watchedAt: '2026-07-01T00:00:00Z' }));
		const { changed } = importLocalHistory([
			entry({ animeId: 1, episodeNumber: 2, watchedAt: '2026-06-01T00:00:00Z' }),
			entry({ animeId: 2, episodeNumber: 4, watchedAt: '2026-09-01T00:00:00Z' }),
			entry({ animeId: 3, watchedAt: '2026-07-15T00:00:00Z' })
		]);
		expect(changed).toBe(2);
		const h = readLocalHistory();
		expect(h.map((e) => e.animeId)).toEqual([2, 1, 3]);
		expect(h.find((e) => e.animeId === 1)?.episodeNumber).toBe(5);
		expect(h.find((e) => e.animeId === 2)?.episodeNumber).toBe(4);
	});
	it('skips rows that are not history entries', () => {
		const { changed } = importLocalHistory([{ animeId: 'x' }, null, 'nope', entry({ animeId: 9 })]);
		expect(changed).toBe(1);
		expect(readLocalHistory().map((e) => e.animeId)).toEqual([9]);
	});
	it('gives back the old history for an Undo', () => {
		upsertLocalHistory(entry({ animeId: 1 }));
		const { before } = importLocalHistory([entry({ animeId: 2 })]);
		replaceLocalHistory(before);
		expect(readLocalHistory().map((e) => e.animeId)).toEqual([1]);
	});
});
