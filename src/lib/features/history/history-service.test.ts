import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { HistoryItem } from '$lib/api/schemas/user';
import type { HistoryEntry } from '$lib/domain/progress';
import { session } from '$lib/features/auth/session.svelte';
import { readLocalHistory } from './local-history';
import { loadMergedHistory, mapApiHistory, recordProgress } from './history-service';

const entry = (over: Partial<HistoryEntry>): HistoryEntry => ({
	animeId: 1, episodeNumber: 1, progressSec: 100, durationSec: 1400, completed: false,
	category: 'sub', watchedAt: '2026-07-01T00:00:00Z', title: 'X', coverImage: null, ...over,
});

const apiItem = (over: Partial<HistoryItem>): HistoryItem => ({
	id: 'row_1',
	animeId: 1535,
	episodeNumber: 5,
	progressSec: 320,
	durationSec: 1400,
	completed: false,
	category: 'sub',
	watchedAt: '2026-07-01T00:00:00.000Z',
	anime: { title: { romaji: 'Death Note' }, coverImage: 'https://x/cover.jpg' },
	...over,
});

class MemStorage {
	private m = new Map<string, string>();
	getItem(k: string) { return this.m.get(k) ?? null; }
	setItem(k: string, v: string) { this.m.set(k, v); }
	removeItem(k: string) { this.m.delete(k); }
}

function jsonResponse(body: unknown, status = 200): Response {
	return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

beforeEach(() => {
	(globalThis as Record<string, unknown>).localStorage = new MemStorage();
	session.user = null;
});

describe('mapApiHistory', () => {
	it('maps fields, deriving category and passing watchedAt through', () => {
		const [mapped] = mapApiHistory([apiItem({})]);
		expect(mapped).toEqual({
			animeId: 1535,
			episodeNumber: 5,
			progressSec: 320,
			durationSec: 1400,
			completed: false,
			category: 'sub',
			watchedAt: '2026-07-01T00:00:00.000Z',
			title: 'Death Note',
			coverImage: 'https://x/cover.jpg'
		});
	});

	it('falls back to title Unknown and null cover when anime summary is missing', () => {
		const [mapped] = mapApiHistory([apiItem({ anime: undefined })]);
		expect(mapped.title).toBe('Unknown');
		expect(mapped.coverImage).toBeNull();
	});

	it('maps dub category through, defaults anything else to sub', () => {
		expect(mapApiHistory([apiItem({ category: 'dub' })])[0].category).toBe('dub');
		expect(mapApiHistory([apiItem({ category: 'weird' })])[0].category).toBe('sub');
	});

	it('falls back to epoch ISO when watchedAt is null', () => {
		const [mapped] = mapApiHistory([apiItem({ watchedAt: null })]);
		expect(mapped.watchedAt).toBe(new Date(0).toISOString());
	});
});

describe('recordProgress', () => {
	it('always writes to local history', () => {
		recordProgress(entry({ animeId: 7 }));
		expect(readLocalHistory()).toHaveLength(1);
		expect(readLocalHistory()[0].animeId).toBe(7);
	});

	it('does not call fetch when signed out', () => {
		const fetchStub = vi.fn();
		vi.stubGlobal('window', { fetch: fetchStub });
		recordProgress(entry({}));
		expect(fetchStub).not.toHaveBeenCalled();
		vi.unstubAllGlobals();
	});

	it('fires a fire-and-forget postHistory call when signed in', async () => {
		session.user = { id: 'u1', email: 'a@b.com', name: 'A', image: null };
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
		vi.stubGlobal('window', { fetch: fetchStub });

		recordProgress(entry({ animeId: 9, episodeNumber: 3, progressSec: 42, durationSec: 500 }));

		expect(fetchStub).toHaveBeenCalledTimes(1);
		const [url, init] = fetchStub.mock.calls[0];
		expect(url).toContain('/api/user/history');
		expect(JSON.parse(init.body)).toEqual({
			animeId: 9,
			episodeNumber: 3,
			progressSec: 42,
			durationSec: 500,
			completed: false,
			category: 'sub'
		});
		vi.unstubAllGlobals();
	});

	it('never throws when the remote call rejects', async () => {
		session.user = { id: 'u1', email: 'a@b.com', name: 'A', image: null };
		vi.stubGlobal('window', { fetch: vi.fn().mockRejectedValue(new Error('network down')) });
		expect(() => recordProgress(entry({}))).not.toThrow();
		await Promise.resolve();
		vi.unstubAllGlobals();
	});
});

describe('loadMergedHistory', () => {
	it('returns local history only when signed out', async () => {
		recordProgress(entry({ animeId: 3 }));
		const result = await loadMergedHistory();
		expect(result.map((e) => e.animeId)).toEqual([3]);
	});

	it('merges local and remote when signed in', async () => {
		recordProgress(entry({ animeId: 3, watchedAt: '2026-06-01T00:00:00Z' }));
		session.user = { id: 'u1', email: 'a@b.com', name: 'A', image: null };
		vi.stubGlobal('window', {
			fetch: vi.fn().mockResolvedValue(
				jsonResponse({ items: [apiItem({ animeId: 4, watchedAt: '2026-07-04T00:00:00.000Z' })], page: 1 })
			)
		});
		const result = await loadMergedHistory();
		expect(result.map((e) => e.animeId)).toEqual([4, 3]);
		vi.unstubAllGlobals();
	});

	it('falls back to local history when the remote call fails', async () => {
		recordProgress(entry({ animeId: 3 }));
		session.user = { id: 'u1', email: 'a@b.com', name: 'A', image: null };
		vi.stubGlobal('window', { fetch: vi.fn().mockRejectedValue(new Error('network down')) });
		const result = await loadMergedHistory();
		expect(result.map((e) => e.animeId)).toEqual([3]);
		vi.unstubAllGlobals();
	});
});
