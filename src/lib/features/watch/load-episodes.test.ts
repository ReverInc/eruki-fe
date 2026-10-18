import { describe, expect, it, vi } from 'vitest';
import { loadEpisodes } from './load-episodes';

function jsonResponse(body: unknown, status = 200): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: { 'Content-Type': 'application/json' }
	});
}

const ctx = (fetch: typeof globalThis.fetch) => ({ fetch, base: 'http://api.test' });

describe('loadEpisodes', () => {
	it('resolves the episode payload with failed: false', async () => {
		const fetchStub = vi
			.fn()
			.mockResolvedValue(jsonResponse({ items: [], source: 'jikan', provisional: false }));
		const result = await loadEpisodes(ctx(fetchStub), 1);
		expect(result).toEqual({ items: [], source: 'jikan', provisional: false, failed: false });
	});

	it('resolves failed: true instead of rejecting when the request errors', async () => {
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ error: {} }, 502));
		const result = await loadEpisodes(ctx(fetchStub), 1);
		expect(result).toMatchObject({ items: [], failed: true });
	});

	it('gives up on a hung request instead of waiting for it', async () => {
		const fetchStub = vi.fn(
			(_url: string, init?: RequestInit) =>
				new Promise<Response>((_resolve, reject) => {
					init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
				})
		);
		const result = await loadEpisodes(ctx(fetchStub as never), 1, 20);
		expect(result).toMatchObject({ items: [], failed: true });
	});
});
