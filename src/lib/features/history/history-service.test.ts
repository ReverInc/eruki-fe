import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { HistoryItem } from '#lib/api/schemas/user.ts';
import type { HistoryEntry } from '#lib/domain/progress.ts';
import { session } from '#lib/features/auth/session.svelte.ts';
import { readLocalHistory } from './local-history';
import { loadMergedHistory, mapApiHistory, recordProgress } from './history-service';

const entry = (over: Partial<HistoryEntry>): HistoryEntry => ({
	animeId: 1, episodeNumber: 1, progressSec: 100, durationSec: 1400, completed: false,
	category: 'sub', watchedAt: '2026-07-01T00:00:00Z', title: 'X', coverImage: null, ...over,
});

// Shape verified live: no `id`, no `category`, no `anime`, and `updatedAt`
// where the old payload had `watchedAt`.
const apiItem = (over: Partial<HistoryItem>): HistoryItem => ({
	animeId: 1535,
	episode: 5,
	positionSeconds: 320,
	durationSeconds: 1400,
	completed: false,
	updatedAt: '2026-07-01T00:00:00.000Z',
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
	it('maps the renamed fields through', () => {
		const [mapped] = mapApiHistory([apiItem({})]);
		expect(mapped).toEqual({
			animeId: 1535,
			episodeNumber: 5,
			progressSec: 320,
			durationSec: 1400,
			completed: false,
			category: 'sub',
			watchedAt: '2026-07-01T00:00:00.000Z',
			title: null,
			coverImage: null
		});
	});

	// The §3.8 case: the route carries no `anime`, so a row for an anime this
	// device has never opened has no title to show. `null` is the honest answer;
	// "Unknown" would read as a real title.
	it('leaves title and cover null when the device has no local counterpart', () => {
		const [mapped] = mapApiHistory([apiItem({ animeId: 999 })], [entry({ animeId: 1 })]);
		expect(mapped.title).toBeNull();
		expect(mapped.coverImage).toBeNull();
	});

	it('takes title, cover and category from the local row when there is one', () => {
		const local = entry({ animeId: 1535, title: 'Death Note', coverImage: 'https://x/c.jpg', category: 'dub' });
		const [mapped] = mapApiHistory([apiItem({})], [local]);
		expect(mapped.title).toBe('Death Note');
		expect(mapped.coverImage).toBe('https://x/c.jpg');
		expect(mapped.category).toBe('dub');
	});

	it('defaults category to sub, since the server row does not carry one', () => {
		expect(mapApiHistory([apiItem({})])[0].category).toBe('sub');
	});

	it('carries a null durationSeconds through', () => {
		expect(mapApiHistory([apiItem({ durationSeconds: null })])[0].durationSec).toBeNull();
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

	it('PUTs the renamed body when signed in', async () => {
		session.user = { id: 'u1', email: 'a@b.com', name: 'A', image: null };
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ saved: true }));
		vi.stubGlobal('window', { fetch: fetchStub });

		recordProgress(entry({ animeId: 9, episodeNumber: 3, progressSec: 42, durationSec: 500 }), 'megaplay');

		expect(fetchStub).toHaveBeenCalledTimes(1);
		const [url, init] = fetchStub.mock.calls[0];
		expect(url).toContain('/api/user/history');
		expect(init.method).toBe('PUT');
		expect(JSON.parse(init.body)).toEqual({
			animeId: 9,
			episode: 3,
			positionSeconds: 42,
			durationSeconds: 500,
			completed: false,
			providerId: 'megaplay'
		});
		vi.unstubAllGlobals();
	});

	it('sends providerId null when no provider is given', async () => {
		session.user = { id: 'u1', email: 'a@b.com', name: 'A', image: null };
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ saved: true }));
		vi.stubGlobal('window', { fetch: fetchStub });
		recordProgress(entry({}));
		expect(JSON.parse(fetchStub.mock.calls[0][1].body).providerId).toBeNull();
		vi.unstubAllGlobals();
	});

	// The server would clamp this silently and answer saved:true, storing a
	// number the user never reached.
	it('clamps a position past the duration before sending', async () => {
		session.user = { id: 'u1', email: 'a@b.com', name: 'A', image: null };
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ saved: true }));
		vi.stubGlobal('window', { fetch: fetchStub });
		recordProgress(entry({ progressSec: 5000, durationSec: 1447 }));
		expect(JSON.parse(fetchStub.mock.calls[0][1].body).positionSeconds).toBe(1447);
		vi.unstubAllGlobals();
	});

	it('never throws when the remote call rejects', async () => {
		session.user = { id: 'u1', email: 'a@b.com', name: 'A', image: null };
		vi.stubGlobal('window', { fetch: vi.fn().mockRejectedValue(new Error('network down')) });
		expect(() => recordProgress(entry({}))).not.toThrow();
		await Promise.resolve();
		vi.unstubAllGlobals();
	});

	it('never throws when the position is implausible and the write is dropped', async () => {
		session.user = { id: 'u1', email: 'a@b.com', name: 'A', image: null };
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ saved: true }));
		vi.stubGlobal('window', { fetch: fetchStub });
		expect(() => recordProgress(entry({ progressSec: 90_000, durationSec: null }))).not.toThrow();
		await Promise.resolve();
		expect(fetchStub).not.toHaveBeenCalled();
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
				jsonResponse({ items: [apiItem({ animeId: 4, updatedAt: '2026-07-04T00:00:00.000Z' })] })
			)
		});
		const result = await loadMergedHistory();
		expect(result.map((e) => e.animeId)).toEqual([4, 3]);
		vi.unstubAllGlobals();
	});

	it('keeps the local title when the same anime comes back from the server', async () => {
		recordProgress(entry({ animeId: 1535, title: 'Death Note', watchedAt: '2026-06-01T00:00:00Z' }));
		session.user = { id: 'u1', email: 'a@b.com', name: 'A', image: null };
		vi.stubGlobal('window', {
			fetch: vi.fn().mockResolvedValue(jsonResponse({ items: [apiItem({})] }))
		});
		const result = await loadMergedHistory();
		expect(result).toHaveLength(1);
		expect(result[0].title).toBe('Death Note');
		expect(result[0].episodeNumber).toBe(5); // the newer server row wins on data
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
