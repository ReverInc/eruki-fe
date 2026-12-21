import { beforeEach, describe, expect, it } from 'vitest';
import { clearSaved, importSaved, isSaved, loadSaved, readSaved, replaceSaved, restoreSaved, save, saved, unsave } from './saved.svelte.ts';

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

	it('restores an unsaved title where it was', () => {
		for (const id of [23, 22, 21]) save({ ...one, animeId: id });
		const removed = unsave(22);
		expect(removed?.index).toBe(1);
		expect(removed?.title.animeId).toBe(22);
		expect(saved.items.map((s) => s.animeId)).toEqual([21, 23]);
		restoreSaved(removed!.title, removed!.index);
		expect(readSaved()).toEqual(saved.items);
		expect(saved.items.map((s) => s.animeId)).toEqual([21, 22, 23]);
	});

	it('does not restore over a title saved again', () => {
		save(one);
		const removed = unsave(21)!;
		save(one);
		const again = readSaved()[0].savedAt;
		restoreSaved(removed.title, removed.index);
		expect(readSaved()).toHaveLength(1);
		expect(readSaved()[0].savedAt).toBe(again);
		expect(unsave(99)).toBeUndefined();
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

describe('importing saved titles', () => {
	beforeEach(() => {
		(globalThis as Record<string, unknown>).localStorage = new MemStorage();
		loadSaved();
	});

	it('adds only titles not saved yet, newest first, and can be undone', () => {
		save(one);
		const mine = readSaved();
		const { before, changed } = importSaved([
			{ ...one, savedAt: '2020-01-01T00:00:00Z' },
			{ ...one, animeId: 22, name: 'Two', savedAt: '2026-01-01T00:00:00Z' },
			{ animeId: 'bad' }
		]);
		expect(changed).toBe(1);
		expect(readSaved().map((s) => s.animeId)).toEqual([21, 22]);
		expect(readSaved()[0]).toEqual(mine[0]);
		replaceSaved(before);
		expect(saved.items.map((s) => s.animeId)).toEqual([21]);
	});
});
