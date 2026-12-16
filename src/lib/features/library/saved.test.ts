import { beforeEach, describe, expect, it } from 'vitest';
import { clearSaved, isSaved, loadSaved, readSaved, save, saved, unsave } from './saved.svelte.ts';

const one = { animeId: 21, romaji: 'One Piece', name: 'ONE PIECE', coverImage: null, coverColor: '#e4a15d' };

class MemStorage {
	private m = new Map<string, string>();
	getItem(k: string) { return this.m.get(k) ?? null; }
	setItem(k: string, v: string) { this.m.set(k, v); }
	removeItem(k: string) { this.m.delete(k); }
}

describe('saved titles', () => {
	beforeEach(() => {
		(globalThis as Record<string, unknown>).localStorage = new MemStorage();
		loadSaved();
	});

	it('saves newest first and keeps one row per title', () => {
		save(one);
		save({ ...one, animeId: 22, name: 'Two' });
		save(one);
		expect(readSaved().map((s) => s.animeId)).toEqual([21, 22]);
		expect(saved.items).toHaveLength(2);
		expect(isSaved(21)).toBe(true);
	});

	it('unsaves and clears', () => {
		save(one);
		unsave(21);
		expect(isSaved(21)).toBe(false);
		save(one);
		clearSaved();
		expect(readSaved()).toEqual([]);
	});

	it('drops bad rows instead of the whole list', () => {
		localStorage.setItem('eruki:saved:v1', JSON.stringify([{ animeId: 'x' }, { ...one, savedAt: '2026-12-16T00:00:00Z' }]));
		expect(readSaved().map((s) => s.animeId)).toEqual([21]);
	});

	it('survives unreadable storage', () => {
		localStorage.setItem('eruki:saved:v1', '{not json');
		expect(readSaved()).toEqual([]);
	});
});
