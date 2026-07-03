import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { ApiError, apiGet, apiSend, proxyUrl } from './client';

function jsonResponse(body: unknown, status = 200): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: { 'Content-Type': 'application/json' }
	});
}

function textResponse(body: string, status: number): Response {
	return new Response(body, { status });
}

const Schema = z.object({ ok: z.boolean() });

describe('apiGet', () => {
	it('joins base and path, parses success JSON', async () => {
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
		const result = await apiGet({ fetch: fetchStub, base: 'http://api.test' }, '/api/anime/1', Schema);
		expect(fetchStub).toHaveBeenCalledWith('http://api.test/api/anime/1', undefined);
		expect(result).toEqual({ ok: true });
	});

	it('falls back to http://localhost:3000 when no base given', async () => {
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
		await apiGet({ fetch: fetchStub }, '/api/anime/1', Schema);
		expect(fetchStub).toHaveBeenCalledWith('http://localhost:3000/api/anime/1', undefined);
	});

	it('passes init through to fetch', async () => {
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
		await apiGet({ fetch: fetchStub, base: 'http://api.test' }, '/api/user/me', Schema, {
			credentials: 'include'
		});
		expect(fetchStub).toHaveBeenCalledWith('http://api.test/api/user/me', { credentials: 'include' });
	});

	it('throws ApiError with parsed JSON body on 404', async () => {
		const fetchStub = vi
			.fn()
			.mockResolvedValue(jsonResponse({ error: 'Anime not found' }, 404));
		await expect(
			apiGet({ fetch: fetchStub, base: 'http://api.test' }, '/api/anime/999', Schema)
		).rejects.toMatchObject({
			status: 404,
			body: { error: 'Anime not found' }
		});
	});

	it('throws ApiError as instanceof ApiError', async () => {
		const fetchStub = vi.fn().mockResolvedValue(textResponse('Forbidden: domain not in allowlist', 403));
		try {
			await apiGet({ fetch: fetchStub, base: 'http://api.test' }, '/api/proxy', Schema);
			throw new Error('should have thrown');
		} catch (err) {
			expect(err).toBeInstanceOf(ApiError);
			expect((err as ApiError).status).toBe(403);
			expect((err as ApiError).body).toBe('Forbidden: domain not in allowlist');
		}
	});
});

describe('apiSend', () => {
	it('sends JSON body with credentials include', async () => {
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
		await apiSend({ fetch: fetchStub, base: 'http://api.test' }, '/api/user/history', Schema, {
			method: 'POST',
			body: { animeId: 1, episodeNumber: 2, progressSec: 10, category: 'sub' }
		});
		expect(fetchStub).toHaveBeenCalledWith('http://api.test/api/user/history', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ animeId: 1, episodeNumber: 2, progressSec: 10, category: 'sub' }),
			credentials: 'include'
		});
	});

	it('throws ApiError on non-2xx', async () => {
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ error: 'Unauthorized' }, 401));
		await expect(
			apiSend({ fetch: fetchStub, base: 'http://api.test' }, '/api/user/history', Schema, {
				method: 'POST',
				body: {}
			})
		).rejects.toMatchObject({ status: 401, body: { error: 'Unauthorized' } });
	});
});

describe('proxyUrl', () => {
	it('returns empty string for falsy input', () => {
		expect(proxyUrl('')).toBe('');
	});

	it('wraps an upstream URL with the proxy endpoint', () => {
		expect(proxyUrl('https://cdn.example.com/master.m3u8', 'http://api.test')).toBe(
			'http://api.test/api/proxy?url=' + encodeURIComponent('https://cdn.example.com/master.m3u8')
		);
	});

	it('skips wrapping when url already contains /api/subtitle/', () => {
		const subtitleUrl = 'http://api.test/api/subtitle/id?url=x&ep=1';
		expect(proxyUrl(subtitleUrl, 'http://api.test')).toBe(subtitleUrl);
	});

	it('falls back to http://localhost:3000 when no base given', () => {
		expect(proxyUrl('https://cdn.example.com/a.m3u8')).toBe(
			'http://localhost:3000/api/proxy?url=' + encodeURIComponent('https://cdn.example.com/a.m3u8')
		);
	});
});
