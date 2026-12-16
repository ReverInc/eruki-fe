import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { env as publicEnv } from '$env/dynamic/public';
import { ApiError, apiGet, apiSend, errorMessage } from './client';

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

	it('sends credentials when the endpoint is marked auth', async () => {
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
		await apiGet({ fetch: fetchStub, base: 'http://api.test' }, '/api/user/me', Schema, {
			auth: true
		});
		expect(fetchStub).toHaveBeenCalledWith('http://api.test/api/user/me', {
			credentials: 'include'
		});
	});

	it('leaves init untouched when auth is not set', async () => {
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
		await apiGet({ fetch: fetchStub, base: 'http://api.test' }, '/api/anime/trending', Schema, {
			init: { headers: { 'x-test': '1' } }
		});
		expect(fetchStub).toHaveBeenCalledWith('http://api.test/api/anime/trending', {
			headers: { 'x-test': '1' }
		});
	});

	it('throws ApiError carrying the envelope code on 404', async () => {
		const fetchStub = vi
			.fn()
			.mockResolvedValue(
				jsonResponse({ error: { code: 'NOT_FOUND', message: 'anime 999 not found' } }, 404)
			);
		await expect(
			apiGet({ fetch: fetchStub, base: 'http://api.test' }, '/api/anime/999', Schema)
		).rejects.toMatchObject({
			status: 404,
			code: 'NOT_FOUND',
			body: { error: { code: 'NOT_FOUND', message: 'anime 999 not found' } }
		});
	});

	it('leaves code null for a better-auth body, whose code is not enveloped', async () => {
		const fetchStub = vi
			.fn()
			.mockResolvedValue(
				jsonResponse(
					{ message: 'Invalid email or password', code: 'INVALID_EMAIL_OR_PASSWORD' },
					401
				)
			);
		try {
			await apiGet({ fetch: fetchStub, base: 'http://api.test' }, '/api/auth/get-session', Schema);
			throw new Error('should have thrown');
		} catch (err) {
			expect(err).toBeInstanceOf(ApiError);
			expect((err as ApiError).code).toBeNull();
			expect((err as ApiError).status).toBe(401);
		}
	});

	it('throws ApiError as instanceof ApiError for a non-JSON body', async () => {
		const fetchStub = vi.fn().mockResolvedValue(textResponse('Bad Gateway', 502));
		try {
			await apiGet({ fetch: fetchStub, base: 'http://api.test' }, '/api/anime/trending', Schema);
			throw new Error('should have thrown');
		} catch (err) {
			expect(err).toBeInstanceOf(ApiError);
			expect((err as ApiError).status).toBe(502);
			expect((err as ApiError).body).toBe('Bad Gateway');
			expect((err as ApiError).code).toBeNull();
		}
	});
});

describe('fetch binding', () => {
	it('calls ctx.fetch without ctx as `this`, so window.fetch does not throw', async () => {
		const seen: unknown[] = [];
		const fetch = vi.fn(function (this: unknown) {
			seen.push(this);
			return Promise.resolve(new Response('{"ok":true}'));
		});
		const ctx = { fetch: fetch as unknown as typeof globalThis.fetch, base: 'https://api.test' };
		await apiGet(ctx, '/x', z.object({ ok: z.boolean() }));
		expect(seen[0]).not.toBe(ctx);
	});
});

describe('resolveBase', () => {
	// The suite stubs $app/environment with dev = true, which is the dev path.
	it('falls back to localhost in dev when PUBLIC_API_BASE is unset', async () => {
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
		await apiGet({ fetch: fetchStub }, '/api/anime/1', Schema);
		expect(fetchStub).toHaveBeenCalledWith('http://localhost:3000/api/anime/1', undefined);
	});

	it('prefers an explicit ctx.base over everything else', async () => {
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
		await apiGet({ fetch: fetchStub, base: 'https://eruki-api.walver.dev' }, '/api/anime/1', Schema);
		expect(fetchStub).toHaveBeenCalledWith('https://eruki-api.walver.dev/api/anime/1', undefined);
	});

	it('uses PUBLIC_API_BASE when it is set', async () => {
		// SvelteKit generates a narrow type for this module from the local .env;
		// the object itself is an ordinary mutable record at runtime.
		const mutableEnv = publicEnv as Record<string, string | undefined>;
		mutableEnv.PUBLIC_API_BASE = 'https://eruki-api.walver.dev';
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
		try {
			await apiGet({ fetch: fetchStub }, '/api/anime/1', Schema);
			expect(fetchStub).toHaveBeenCalledWith(
				'https://eruki-api.walver.dev/api/anime/1',
				undefined
			);
		} finally {
			mutableEnv.PUBLIC_API_BASE = undefined;
		}
	});
});

describe('errorMessage', () => {
	it('reads the envelope message', () => {
		expect(errorMessage({ error: { code: 'BAD_REQUEST', message: 'Invalid query' } }, 'fb')).toBe(
			'Invalid query'
		);
	});

	it('reads a top-level message, as better-auth sends', () => {
		expect(errorMessage({ message: 'Invalid email or password' }, 'fb')).toBe(
			'Invalid email or password'
		);
	});

	it('falls back for a string body', () => {
		expect(errorMessage('Bad Gateway', 'fb')).toBe('fb');
	});

	it('falls back for an empty envelope message', () => {
		expect(errorMessage({ error: { code: 'INTERNAL', message: '' } }, 'fb')).toBe('fb');
	});

	// Verified against the running backend: better-auth answers a flat
	// { message, code } and never the { error: { ... } } envelope, while the
	// shared /api/* middleware in front of it answers the envelope. Both dialects
	// reach the same catch block in AuthModal.
	it('reads a live-shaped better-auth sign-in failure', () => {
		const body = { message: 'Invalid email or password', code: 'INVALID_EMAIL_OR_PASSWORD' };
		expect(errorMessage(body, 'Something went wrong')).toBe('Invalid email or password');
	});

	it('reads a live-shaped envelope failure on the same route', () => {
		const body = { error: { code: 'RATE_LIMITED', message: 'Too many requests' } };
		expect(errorMessage(body, 'Something went wrong')).toBe('Too many requests');
	});
});

describe('apiSend', () => {
	it('sends JSON body with credentials include', async () => {
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
		await apiSend({ fetch: fetchStub, base: 'http://api.test' }, '/api/user/history', Schema, {
			method: 'PUT',
			body: { animeId: 1, episode: 2, positionSeconds: 10 }
		});
		expect(fetchStub).toHaveBeenCalledWith('http://api.test/api/user/history', {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ animeId: 1, episode: 2, positionSeconds: 10 }),
			credentials: 'include'
		});
	});

	it('throws ApiError with the envelope code on non-2xx', async () => {
		const fetchStub = vi
			.fn()
			.mockResolvedValue(
				jsonResponse({ error: { code: 'UNAUTHORIZED', message: 'Sign-in required' } }, 401)
			);
		await expect(
			apiSend({ fetch: fetchStub, base: 'http://api.test' }, '/api/user/history', Schema, {
				method: 'PUT',
				body: {}
			})
		).rejects.toMatchObject({ status: 401, code: 'UNAUTHORIZED' });
	});
});
