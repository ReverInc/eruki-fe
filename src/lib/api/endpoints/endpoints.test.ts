import { describe, expect, it, vi } from 'vitest';
import type { Ctx } from '../client';
import {
	getAnimeDetail,
	getEpisodes,
	getSchedule,
	getSeasonal,
	getTrending,
	searchAnime
} from './anime';
import { getEmbeds, getSkipTimes, reportEmbed } from './embeds';
import {
	addFavorite,
	getContinue,
	getFavorite,
	getFavorites,
	getHistory,
	getMe,
	putHistory,
	removeFavorite,
	sanitizeDuration,
	sanitizePosition
} from './user';
import { getSession, signIn, signOut, signUp } from './auth';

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

const ANIME = {
	id: 1535,
	malId: 1535,
	title: { romaji: 'Death Note', english: 'Death Note', native: 'デスノート' },
	description: null,
	coverImage: null,
	coverColor: null,
	bannerImage: null,
	format: 'TV',
	status: 'FINISHED',
	episodes: 37,
	duration: 23,
	season: 'FALL',
	seasonYear: 2006,
	genres: [],
	meanScore: 84,
	popularity: 100000,
	isAdult: false,
	studios: [],
	nextAiringEpisode: null
};

const LIST = { items: [ANIME], pageInfo: { page: 1, perPage: 20, hasNextPage: false } };

describe('anime endpoints', () => {
	it('getTrending sends only page and perPage', async () => {
		const { ctx, fetchStub } = makeCtx(LIST);
		await getTrending(ctx, { page: 2, perPage: 12 });
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/anime/trending?page=2&perPage=12`, undefined);
	});

	it('getTrending with no params omits the query string', async () => {
		const { ctx, fetchStub } = makeCtx(LIST);
		await getTrending(ctx);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/anime/trending`, undefined);
	});

	// The backend accepts and silently discards sort/status/format/season on
	// this route, so a filter reaching the wire at all would be a wrong list
	// with no error. The signature is the only thing standing in the way.
	it('getTrending has no way to send a filter param', async () => {
		const { ctx, fetchStub } = makeCtx(LIST);
		await getTrending(ctx, { page: 1 } as Parameters<typeof getTrending>[1]);
		const url = fetchStub.mock.calls[0][0] as string;
		expect(url).not.toMatch(/sort=|status=|format=|season=|seasonYear=/);
	});

	it('getSeasonal sends season, year, page and perPage', async () => {
		const { ctx, fetchStub } = makeCtx(LIST);
		await getSeasonal(ctx, { season: 'SUMMER', year: 2026, page: 1, perPage: 24 });
		expect(fetchStub).toHaveBeenCalledWith(
			`${BASE}/api/anime/seasonal?season=SUMMER&year=2026&page=1&perPage=24`,
			undefined
		);
	});

	it('searchAnime forwards the filters the route actually supports', async () => {
		const { ctx, fetchStub } = makeCtx(LIST);
		await searchAnime(ctx, {
			q: 'death note',
			page: 3,
			sort: 'SCORE_DESC',
			genre: 'Thriller'
		});
		expect(fetchStub).toHaveBeenCalledWith(
			`${BASE}/api/anime/search?q=death+note&page=3&genre=Thriller&sort=SCORE_DESC`,
			undefined
		);
	});

	it('never sends format, which the platform accepts only as TV and 400s otherwise', async () => {
		const { ctx, fetchStub } = makeCtx(LIST);
		await searchAnime(ctx, { q: 'frieren', sort: 'SCORE_DESC' });
		const url = fetchStub.mock.calls[0][0] as string;
		expect(url).not.toContain('format');
	});

	it('searchAnime omits absent optional filters', async () => {
		const { ctx, fetchStub } = makeCtx(LIST);
		await searchAnime(ctx, { q: 'frieren' });
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/anime/search?q=frieren`, undefined);
	});

	it('getSchedule builds from/to params', async () => {
		const { ctx, fetchStub } = makeCtx({ items: [] });
		await getSchedule(ctx, 100, 200);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/anime/schedule?from=100&to=200`, undefined);
	});

	it('getAnimeDetail parses a bare detail object', async () => {
		const { ctx, fetchStub } = makeCtx({
			...ANIME,
			tags: [],
			trailer: null,
			relations: [],
			recommendations: [],
			characters: []
		});
		const result = await getAnimeDetail(ctx, 1535);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/anime/1535`, undefined);
		expect(result.title.romaji).toBe('Death Note');
	});

	it('getEpisodes builds the episodes path and keeps the source', async () => {
		const { ctx, fetchStub } = makeCtx({
			items: [
				{
					number: 1,
					title: 'Rebirth',
					titleJapanese: null,
					aired: null,
					filler: null,
					recap: null,
					score: null
				}
			],
			source: 'mixed',
			provisional: false
		});
		const result = await getEpisodes(ctx, 1535);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/anime/1535/episodes`, undefined);
		expect(result.source).toBe('mixed');
		expect(result.items[0].filler).toBeNull();
	});

	it('getEpisodes accepts the anizip source', async () => {
		const { ctx } = makeCtx({ items: [], source: 'anizip', provisional: false });
		const result = await getEpisodes(ctx, 153406);
		expect(result.source).toBe('anizip');
	});

	it('throws ApiError carrying the envelope code on a 404 detail', async () => {
		const fetchStub = vi
			.fn()
			.mockResolvedValue(
				jsonResponse({ error: { code: 'NOT_FOUND', message: 'anime 999 not found' } }, 404)
			);
		await expect(getAnimeDetail({ fetch: fetchStub, base: BASE }, 999)).rejects.toMatchObject({
			status: 404,
			code: 'NOT_FOUND'
		});
	});
});

const HISTORY_ROW = {
	animeId: 1535,
	episode: 5,
	positionSeconds: 320,
	durationSeconds: 1400,
	completed: false,
	updatedAt: '2026-07-01T00:00:00.000Z'
};

describe('user endpoints', () => {
	it('getMe reads the wrapped user object with credentials include', async () => {
		const { ctx, fetchStub } = makeCtx({
			user: { id: 'user_1', email: 'test@example.com', name: 'Ada' }
		});
		const res = await getMe(ctx);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/user/me`, { credentials: 'include' });
		expect(res.user.name).toBe('Ada');
	});

	it('getContinue parses the items envelope with a hydrated anime', async () => {
		const { ctx, fetchStub } = makeCtx({ items: [{ ...HISTORY_ROW, anime: ANIME }] });
		const res = await getContinue(ctx);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/user/continue`, { credentials: 'include' });
		expect(res.items[0].anime?.title.romaji).toBe('Death Note');
	});

	it('getContinue accepts a null anime for an id that could not be resolved', async () => {
		const { ctx } = makeCtx({ items: [{ ...HISTORY_ROW, anime: null }] });
		const res = await getContinue(ctx);
		expect(res.items[0].anime).toBeNull();
	});

	it('getFavorites parses the items envelope', async () => {
		const { ctx, fetchStub } = makeCtx({
			items: [{ animeId: 1535, createdAt: '2026-07-01T00:00:00.000Z', anime: ANIME }]
		});
		const res = await getFavorites(ctx);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/user/favorites`, { credentials: 'include' });
		expect(res.items[0].createdAt).toBe('2026-07-01T00:00:00.000Z');
	});

	it('getFavorite reads { favorite } rather than { isFavorite }', async () => {
		const { ctx, fetchStub } = makeCtx({ favorite: true });
		const res = await getFavorite(ctx, 42);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/user/favorites/42`, {
			credentials: 'include'
		});
		expect(res.favorite).toBe(true);
	});

	it('addFavorite PUTs and reads the acknowledgement', async () => {
		const { ctx, fetchStub } = makeCtx({ saved: true });
		const res = await addFavorite(ctx, 42);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/user/favorites/42`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({}),
			credentials: 'include'
		});
		expect(res.saved).toBe(true);
	});

	it('removeFavorite DELETEs and reads the acknowledgement', async () => {
		const { ctx, fetchStub } = makeCtx({ removed: true });
		const res = await removeFavorite(ctx, 42);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/user/favorites/42`, {
			method: 'DELETE',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({}),
			credentials: 'include'
		});
		expect(res.removed).toBe(true);
	});

	it('putHistory PUTs the renamed body', async () => {
		const { ctx, fetchStub } = makeCtx({ saved: true });
		await putHistory(ctx, {
			animeId: 21,
			episode: 3,
			positionSeconds: 452,
			durationSeconds: 1447,
			completed: false,
			providerId: 'megaplay'
		});
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/user/history`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				animeId: 21,
				episode: 3,
				positionSeconds: 452,
				durationSeconds: 1447,
				completed: false,
				providerId: 'megaplay'
			}),
			credentials: 'include'
		});
	});

	it('putHistory clamps a position past the duration instead of letting the server do it silently', async () => {
		const { ctx, fetchStub } = makeCtx({ saved: true });
		await putHistory(ctx, { animeId: 21, episode: 3, positionSeconds: 5000, durationSeconds: 1447 });
		expect(JSON.parse(fetchStub.mock.calls[0][1].body).positionSeconds).toBe(1447);
	});

	it('putHistory sends null rather than a zero duration', async () => {
		const { ctx, fetchStub } = makeCtx({ saved: true });
		await putHistory(ctx, { animeId: 21, episode: 1, positionSeconds: 0, durationSeconds: 0 });
		expect(JSON.parse(fetchStub.mock.calls[0][1].body).durationSeconds).toBeNull();
	});

	it('putHistory rejects an implausible position without spending a request', async () => {
		const { ctx, fetchStub } = makeCtx({ saved: true });
		await expect(
			putHistory(ctx, { animeId: 21, episode: 3, positionSeconds: 90_000 })
		).rejects.toBeInstanceOf(RangeError);
		expect(fetchStub).not.toHaveBeenCalled();
	});

	it('getHistory has no page parameter', async () => {
		const { ctx, fetchStub } = makeCtx({ items: [HISTORY_ROW] });
		await getHistory(ctx);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/user/history`, {
			credentials: 'include'
		});
	});
});

describe('sanitizeDuration', () => {
	// Observed live: tryembed posts duration 0 before metadata loads, and the
	// contract types durationSeconds as a POSITIVE int, so a zero 400s the whole
	// write rather than just being ignored.
	it('treats a zero duration as unknown', () => {
		expect(sanitizeDuration(0)).toBeNull();
	});

	it('treats a negative or non-finite duration as unknown', () => {
		expect(sanitizeDuration(-1)).toBeNull();
		expect(sanitizeDuration(Number.NaN)).toBeNull();
		expect(sanitizeDuration(Number.POSITIVE_INFINITY)).toBeNull();
	});

	it('passes null and undefined through', () => {
		expect(sanitizeDuration(null)).toBeNull();
		expect(sanitizeDuration(undefined)).toBeNull();
	});

	it('floors a real duration', () => {
		expect(sanitizeDuration(1446.95)).toBe(1446);
	});
});

describe('sanitizePosition', () => {
	it('floors a fractional position', () => {
		expect(sanitizePosition(452.87, 1447)).toBe(452);
	});

	it('clamps to the duration when one is known', () => {
		expect(sanitizePosition(5000, 1447)).toBe(1447);
	});

	it('leaves a position alone when no duration is known', () => {
		expect(sanitizePosition(5000, null)).toBe(5000);
	});

	it('rejects a position past the 24h server bound', () => {
		expect(sanitizePosition(90_000, null)).toBeNull();
	});

	it('accepts a long position that the duration clamps back under the bound', () => {
		expect(sanitizePosition(90_000, 1447)).toBe(1447);
	});

	it('rejects a negative or non-finite position', () => {
		expect(sanitizePosition(-1, 1447)).toBeNull();
		expect(sanitizePosition(Number.NaN, 1447)).toBeNull();
	});
});

describe('auth endpoints', () => {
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

describe('embed endpoints', () => {
	const SERVER = {
		id: 'megaplay',
		label: 'Primary',
		order: 1,
		url: 'https://megaplay.buzz/stream/ani/1535/2/sub?t=120',
		origin: 'https://megaplay.buzz',
		capabilities: { resume: true, progressEvents: true, dub: true }
	};

	it('getEmbeds sends animeId, episode, category and t', async () => {
		const { ctx, fetchStub } = makeCtx({ servers: [SERVER] });
		await getEmbeds(ctx, { animeId: 1535, episode: 2, category: 'sub', t: 120 });
		expect(fetchStub).toHaveBeenCalledWith(
			`${BASE}/api/embeds?animeId=1535&episode=2&category=sub&t=120`,
			undefined
		);
	});

	it('getEmbeds floors a fractional resume position', async () => {
		const { ctx, fetchStub } = makeCtx({ servers: [] });
		await getEmbeds(ctx, { animeId: 1, episode: 1, t: 452.87 });
		expect(fetchStub.mock.calls[0][0]).toContain('t=452');
	});

	// The server only appends `?t=` for resume-capable providers, and only when
	// t > 0; sending a zero would be noise.
	it('getEmbeds omits t when there is nothing to resume', async () => {
		const { ctx, fetchStub } = makeCtx({ servers: [] });
		await getEmbeds(ctx, { animeId: 1, episode: 1, t: 0 });
		expect(fetchStub.mock.calls[0][0]).not.toContain('t=');
	});

	it('getEmbeds parses an empty server list as a real answer', async () => {
		const { ctx } = makeCtx({ servers: [] });
		await expect(getEmbeds(ctx, { animeId: 1, episode: 1 })).resolves.toEqual({ servers: [] });
	});

	it('getSkipTimes builds the query', async () => {
		const { ctx, fetchStub } = makeCtx({ op: null, ed: null, recap: null, episodeLength: null });
		await getSkipTimes(ctx, 1535, 2);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/skip?animeId=1535&episode=2`, undefined);
	});

	it('getSkipTimes accepts an all-null body as success', async () => {
		const { ctx } = makeCtx({ op: null, ed: null, recap: null, episodeLength: null });
		await expect(getSkipTimes(ctx, 1, 1)).resolves.toEqual({
			op: null,
			ed: null,
			recap: null,
			episodeLength: null
		});
	});

	it('reportEmbed POSTs the report body', async () => {
		const { ctx, fetchStub } = makeCtx({ received: true });
		await reportEmbed(ctx, {
			animeId: 21,
			episode: 1,
			providerId: 'megaplay',
			category: 'sub',
			reason: 'black screen'
		});
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/report`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				animeId: 21,
				episode: 1,
				providerId: 'megaplay',
				category: 'sub',
				reason: 'black screen'
			}),
			credentials: 'include'
		});
	});
});
