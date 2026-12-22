import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import type { HistoryEntry } from '#lib/domain/progress.ts';
import { upsertLocalHistory } from '#lib/features/history/local-history.ts';

// app.html's inline script, run the way the browser runs it: before the app,
// with only localStorage and <html> to work with.
const html = readFileSync(new URL('../../../app.html', import.meta.url), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? '';

class MemStorage {
	private m = new Map<string, string>();
	getItem(k: string) { return this.m.get(k) ?? null; }
	setItem(k: string, v: string) { this.m.set(k, v); }
	removeItem(k: string) { this.m.delete(k); }
}

function run(storage: unknown): string | undefined {
	const attrs = new Map<string, string>();
	const documentElement = { setAttribute: (k: string, v: string) => attrs.set(k, v) };
	new Function('localStorage', 'document', script)(storage, { documentElement });
	return attrs.get('data-continue');
}

const entry = (over: Partial<HistoryEntry>): HistoryEntry => ({
	animeId: 1, episodeNumber: 1, progressSec: 100, durationSec: 1400, completed: false,
	category: 'sub', watchedAt: '2026-07-01T00:00:00Z', title: 'X', coverImage: null, ...over,
});

let storage: MemStorage;
beforeEach(() => {
	storage = new MemStorage();
	(globalThis as Record<string, unknown>).localStorage = storage;
});

describe('app.html Continue watching hint', () => {
	it('counts unfinished entries written by local history', () => {
		upsertLocalHistory(entry({ animeId: 1 }));
		upsertLocalHistory(entry({ animeId: 2, completed: true }));
		upsertLocalHistory(entry({ animeId: 3 }));
		expect(run(storage)).toBe('2');
	});
	it('caps at the eight cards the rail shows', () => {
		for (let i = 0; i < 12; i++) upsertLocalHistory(entry({ animeId: i }));
		expect(run(storage)).toBe('8');
	});
	it('leaves the page alone with no history or only finished titles', () => {
		expect(run(storage)).toBeUndefined();
		upsertLocalHistory(entry({ completed: true }));
		expect(run(storage)).toBeUndefined();
	});
	it('takes the count the rail last showed when it held more, such as next episodes', () => {
		for (let i = 0; i < 4; i++) upsertLocalHistory(entry({ animeId: i, completed: i > 0 }));
		storage.setItem('eruki:continue:v1', '3');
		expect(run(storage)).toBe('3');
		storage.setItem('eruki:continue:v1', '0');
		expect(run(storage)).toBe('1');
	});
	it('never holds more cards than there are titles in history', () => {
		storage.setItem('eruki:continue:v1', '5');
		expect(run(storage)).toBeUndefined();
		upsertLocalHistory(entry({}));
		expect(run(storage)).toBe('1');
	});
	it('survives corrupt or blocked storage', () => {
		storage.setItem('eruki:history:v1', '{nope');
		expect(run(storage)).toBeUndefined();
		storage.setItem('eruki:history:v1', '{"a":1}');
		expect(run(storage)).toBeUndefined();
		const blocked = { getItem: () => { throw new Error('SecurityError'); } };
		expect(() => run(blocked)).not.toThrow();
	});
});
