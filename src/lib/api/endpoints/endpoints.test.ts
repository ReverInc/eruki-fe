import { describe, expect, it, vi } from 'vitest';
import type { Ctx } from '../client';
import { getAnimeInfo, getSchedule, getTrending, searchAnime } from './anime';
import { getStream } from './stream';
import {
	getContinue,
	getFavorite,
	getFavorites,
	getHistory,
	getMe,
	postHistory,
	toggleFavorite
} from './user';
import { getAuthProviders, getSession, signIn, signOut, signUp } from './auth';

const BASE = 'http://api.test';

function jsonResponse(body: unknown, status = 200): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: { 'Content-Type': 'application/json' }
	});
}

function makeCtx(body: unknown): { ctx: Ctx; fetchStub: ReturnType<typeof vi.fn> } {
	const fetchStub = vi.fn().mockResolvedValue(jsonResponse(body));
	return { ctx: { fetch: fetchStub, base: BASE }, fetchStub };
}

describe('anime endpoints', () => {
	it('getTrending builds query string in declared order', async () => {
		const { ctx, fetchStub } = makeCtx({ items: [], hasMore: false });
		await getTrending(ctx, { sort: 'TRENDING_DESC', page: 2 });
		expect(fetchStub).toHaveBeenCalledWith(
			`${BASE}/api/anime/trending?sort=TRENDING_DESC&page=2`,
			undefined
		);
	});

	it('getTrending with no params omits the query string', async () => {
		const { ctx, fetchStub } = makeCtx({ items: [], hasMore: false });
		await getTrending(ctx);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/anime/trending`, undefined);
	});

	it('searchAnime builds q and page params', async () => {
		const { ctx, fetchStub } = makeCtx({ items: [], hasMore: false });
		await searchAnime(ctx, 'death note', 3);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/anime/search?q=death+note&page=3`, undefined);
	});

	it('getSchedule builds from/to params', async () => {
		const { ctx, fetchStub } = makeCtx({ items: [] });
		await getSchedule(ctx, 100, 200);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/anime/schedule?from=100&to=200`, undefined);
	});

	it('getSchedule omits query string when no params given', async () => {
		const { ctx, fetchStub } = makeCtx({ items: [] });
		await getSchedule(ctx);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/anime/schedule`, undefined);
	});

	it('getAnimeInfo builds the id path', async () => {
		const { ctx, fetchStub } = makeCtx({
			anime: {
				id: 1,
				title: { romaji: 'Death Note', english: null, native: null },
				description: null,
				type: 'TV',
				status: 'FINISHED',
				episodesCount: 37,
				durationMin: 23,
				season: null,
				seasonYear: null,
				averageScore: null,
				popularity: null,
				coverImage: null,
				bannerImage: null,
				genres: [],
				studios: [],
				tags: [],
				countryOfOrigin: null,
				isAdult: false,
				officialSite: null,
				malId: null,
				trailerUrl: null,
				synonyms: [],
				source: null,
				lastSyncedAt: '2026-07-01T00:00:00.000Z'
			},
			episodes: [],
			seasons: []
		});
		await getAnimeInfo(ctx, 1535);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/anime/1535`, undefined);
	});

	it('throws ApiError with status/body on 404 anime not found', async () => {
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ error: 'Anime not found' }, 404));
		await expect(getAnimeInfo({ fetch: fetchStub, base: BASE }, 999)).rejects.toMatchObject({
			status: 404,
			body: { error: 'Anime not found' }
		});
	});
});

describe('stream endpoint', () => {
	it('getStream builds the ep path with category', async () => {
		const { ctx, fetchStub } = makeCtx({
			sources: [],
			subtitles: [],
			skipIntro: null,
			skipOutro: null
		});
		await getStream(ctx, 1535, 1, 'sub');
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/anime/1535/ep/1?category=sub`, undefined);
	});
});

describe('user endpoints', () => {
	it('getMe sends credentials include', async () => {
		const { ctx, fetchStub } = makeCtx({
			id: 'user_1',
			email: 'test@example.com',
			username: 'testuser',
			avatarUrl: null
		});
		await getMe(ctx);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/user/me`, { credentials: 'include' });
	});

	it('getContinue parses a bare array with credentials include', async () => {
		const { ctx, fetchStub } = makeCtx([
			{ animeId: 1, episodeNumber: 5, progressSec: 320, category: 'sub', title: 'Death Note', coverImage: null }
		]);
		const result = await getContinue(ctx);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/user/continue`, { credentials: 'include' });
		expect(result).toHaveLength(1);
	});

	it('getFavorites parses a bare array with credentials include', async () => {
		const { ctx, fetchStub } = makeCtx([{ animeId: 1, addedAt: null }]);
		await getFavorites(ctx);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/user/favorites`, { credentials: 'include' });
	});

	it('getFavorite builds the animeId path with credentials include', async () => {
		const { ctx, fetchStub } = makeCtx({ isFavorite: true });
		await getFavorite(ctx, 42);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/user/favorites/42`, { credentials: 'include' });
	});

	it('toggleFavorite POSTs with credentials include', async () => {
		const { ctx, fetchStub } = makeCtx({ isFavorite: true });
		await toggleFavorite(ctx, 42);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/user/favorites/42`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({}),
			credentials: 'include'
		});
	});

	it('postHistory POSTs the body JSON with credentials include', async () => {
		const { ctx, fetchStub } = makeCtx({ ok: true });
		const body = { animeId: 1, episodeNumber: 5, progressSec: 320, category: 'sub' };
		await postHistory(ctx, body);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/user/history`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(body),
			credentials: 'include'
		});
	});

	it('getHistory builds the page query with credentials include', async () => {
		const { ctx, fetchStub } = makeCtx({ items: [], page: 2 });
		await getHistory(ctx, 2);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/user/history?page=2`, { credentials: 'include' });
	});

	it('getHistory defaults to page 1', async () => {
		const { ctx, fetchStub } = makeCtx({ items: [], page: 1 });
		await getHistory(ctx);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/user/history?page=1`, { credentials: 'include' });
	});
});

describe('auth endpoints', () => {
	it('getAuthProviders has no credentials requirement', async () => {
		const { ctx, fetchStub } = makeCtx({ google: true, discord: false });
		await getAuthProviders(ctx);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/auth-providers`, undefined);
	});

	it('signIn POSTs email/password with credentials include', async () => {
		const { ctx, fetchStub } = makeCtx({
			redirect: false,
			token: 'tok',
			user: {
				id: 'u1',
				email: 'a@b.com',
				name: 'A',
				image: null,
				emailVerified: true,
				createdAt: '2026-07-01T00:00:00.000Z',
				updatedAt: '2026-07-01T00:00:00.000Z'
			}
		});
		await signIn(ctx, 'a@b.com', 'secret');
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/auth/sign-in/email`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email: 'a@b.com', password: 'secret' }),
			credentials: 'include'
		});
	});

	it('signUp POSTs email/password/name with credentials include', async () => {
		const { ctx, fetchStub } = makeCtx({
			token: 'tok',
			user: {
				id: 'u1',
				email: 'a@b.com',
				name: 'A',
				image: null,
				emailVerified: false,
				createdAt: '2026-07-01T00:00:00.000Z',
				updatedAt: '2026-07-01T00:00:00.000Z'
			}
		});
		await signUp(ctx, 'a@b.com', 'secret', 'A');
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/auth/sign-up/email`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email: 'a@b.com', password: 'secret', name: 'A' }),
			credentials: 'include'
		});
	});

	it('signOut POSTs an empty JSON body with credentials include', async () => {
		const { ctx, fetchStub } = makeCtx({ success: true });
		await signOut(ctx);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/auth/sign-out`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({}),
			credentials: 'include'
		});
	});

	it('getSession returns null body when unauthenticated', async () => {
		const fetchStub = vi.fn().mockResolvedValue(jsonResponse(null));
		const result = await getSession({ fetch: fetchStub, base: BASE });
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/auth/get-session`, { credentials: 'include' });
		expect(result).toBeNull();
	});

	it('getSession parses session+user when authenticated', async () => {
		const { ctx } = makeCtx({
			session: { id: 's1', expiresAt: '2026-08-01T00:00:00.000Z' },
			user: {
				id: 'u1',
				email: 'a@b.com',
				name: 'A',
				image: null,
				emailVerified: true,
				createdAt: '2026-07-01T00:00:00.000Z',
				updatedAt: '2026-07-01T00:00:00.000Z'
			}
		});
		const result = await getSession(ctx);
		expect(result).not.toBeNull();
	});
});
