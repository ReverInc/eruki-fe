import { describe, expect, it, vi } from 'vitest';
import type { Ctx } from '../client';
import {
	getAnimeDetail,
	getEpisodes,
	getSchedule,
	getSeasonal,
	getSeries,
	getTrending,
	searchAnime
} from './anime';
import { getEmbeds, getSkipTimes, reportEmbed } from './embeds';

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

	it('getSeries accepts a film among the seasons', async () => {
		const film = { id: 2, title: { romaji: 'Film', english: null, native: null }, coverImage: null, coverColor: null, format: 'MOVIE', status: null, season: null, seasonYear: null, episodes: null, available: false };
		const { ctx, fetchStub } = makeCtx({ items: [film] });
		expect((await getSeries(ctx, 1535)).items).toEqual([film]);
		expect(fetchStub).toHaveBeenCalledWith(`${BASE}/api/anime/1535/series`, undefined);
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
			})
		});
	});
});
