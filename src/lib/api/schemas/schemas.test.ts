import { describe, expect, it } from 'vitest';
import {
	AnimeDetailSchema,
	AnimeListResponseSchema,
	EpisodesResponseSchema,
	ScheduleResponseSchema
} from './anime';
import { EmbedsResponseSchema, SkipTimesSchema } from './embeds';
import {
	ContinueResponseSchema,
	FavoriteStatusSchema,
	FavoritesResponseSchema,
	HistoryResponseSchema,
	UserResponseSchema
} from './user';

const ANIME = {
	id: 1535,
	malId: 1535,
	title: { romaji: 'Death Note', english: 'Death Note', native: 'デスノート' },
	description: 'A notebook that kills.',
	coverImage: 'https://example.com/cover.jpg',
	coverColor: '#e4a15d',
	bannerImage: null,
	format: 'TV',
	status: 'FINISHED',
	episodes: 37,
	duration: 23,
	season: 'FALL',
	seasonYear: 2006,
	genres: ['Mystery', 'Thriller'],
	meanScore: 84,
	popularity: 100000,
	isAdult: false,
	studios: ['Madhouse'],
	nextAiringEpisode: null,
	unexpectedKey: 'ignored'
};

describe('AnimeListResponseSchema', () => {
	const fixture = {
		items: [ANIME],
		pageInfo: { page: 1, perPage: 20, hasNextPage: true, unexpectedKey: 'ignored' },
		unexpectedKey: 'ignored'
	};

	it('parses a list response with unexpected extra keys', () => {
		expect(AnimeListResponseSchema.parse(fixture)).toBeTruthy();
	});

	it('rejects the old { items, hasMore } envelope', () => {
		expect(() => AnimeListResponseSchema.parse({ items: [ANIME], hasMore: true })).toThrow();
	});

	it('rejects when items is not an array', () => {
		expect(() => AnimeListResponseSchema.parse({ ...fixture, items: 'not-an-array' })).toThrow();
	});

	it('keeps the title object rather than flattening it', () => {
		const parsed = AnimeListResponseSchema.parse(fixture);
		expect(parsed.items[0].title.romaji).toBe('Death Note');
		expect(parsed.items[0].title.english).toBe('Death Note');
	});

	it('accepts a null format, status and meanScore', () => {
		const sparse = { ...ANIME, format: null, status: null, meanScore: null };
		expect(AnimeListResponseSchema.parse({ ...fixture, items: [sparse] })).toBeTruthy();
	});

	it('parses a nextAiringEpisode when present', () => {
		const airing = { ...ANIME, nextAiringEpisode: { episode: 8, airingAt: 1787236200 } };
		const parsed = AnimeListResponseSchema.parse({ ...fixture, items: [airing] });
		expect(parsed.items[0].nextAiringEpisode).toEqual({ episode: 8, airingAt: 1787236200 });
	});
});

describe('AnimeDetailSchema', () => {
	const fixture = {
		...ANIME,
		tags: ['Psychological'],
		trailer: { id: 'NlJZ-YgAt-c', site: 'youtube' },
		relations: [
			{
				id: 30021,
				relationType: 'ADAPTATION',
				title: 'Death Note',
				coverImage: 'https://example.com/manga.jpg',
				format: 'MANGA',
				unexpectedKey: 'ignored'
			}
		],
		recommendations: [
			{ id: 1575, title: 'Code Geass', coverImage: null, meanScore: 86, unexpectedKey: 'ignored' }
		],
		characters: [
			{
				id: 80,
				name: 'Light Yagami',
				image: null,
				role: 'MAIN',
				voiceActor: { id: 95011, name: 'Mamoru Miyano', image: null },
				unexpectedKey: 'ignored'
			}
		]
	};

	it('parses a bare detail object with unexpected extra keys', () => {
		expect(AnimeDetailSchema.parse(fixture)).toBeTruthy();
	});

	it('accepts a null trailer and a character with no voice actor', () => {
		const sparse = {
			...fixture,
			trailer: null,
			characters: [{ id: 80, name: 'Light Yagami', image: null, role: 'MAIN', voiceActor: null }]
		};
		expect(AnimeDetailSchema.parse(sparse)).toBeTruthy();
	});

	it('keeps non-video relation formats intact for the caller to filter', () => {
		const parsed = AnimeDetailSchema.parse(fixture);
		expect(parsed.relations[0].format).toBe('MANGA');
	});

	it('rejects a detail payload wrapped in the old { anime } envelope', () => {
		expect(() => AnimeDetailSchema.parse({ anime: fixture })).toThrow();
	});
});

describe('EpisodesResponseSchema', () => {
	const jikanRow = {
		number: 1,
		title: 'Rebirth',
		titleJapanese: '新生',
		aired: '2006-10-04T00:00:00+00:00',
		filler: false,
		recap: false,
		score: 4.33,
		unexpectedKey: 'ignored'
	};

	const placeholderRow = {
		number: 7,
		title: null,
		titleJapanese: null,
		aired: null,
		filler: null,
		recap: null,
		score: null
	};

	it('parses a jikan-sourced list', () => {
		expect(
			EpisodesResponseSchema.parse({ items: [jikanRow], source: 'jikan', provisional: false, unexpectedKey: 'ignored' })
		).toBeTruthy();
	});

	it('parses a mixed list with real rows and placeholders interleaved', () => {
		const parsed = EpisodesResponseSchema.parse({
			items: [jikanRow, placeholderRow],
			source: 'mixed',
			provisional: false
		});
		expect(parsed.items).toHaveLength(2);
	});

	// The whole point of the tri-state: `null` means Jikan never described the
	// episode, which is not the same answer as `false`. Collapsing them would
	// label unclassified episodes as canon.
	it('keeps filler and recap as three distinct values', () => {
		const parsed = EpisodesResponseSchema.parse({
			items: [jikanRow, { ...jikanRow, number: 2, filler: true, recap: true }, placeholderRow],
			source: 'mixed',
			provisional: false
		});
		expect(parsed.items[0].filler).toBe(false);
		expect(parsed.items[1].filler).toBe(true);
		expect(parsed.items[2].filler).toBeNull();
	});

	it('accepts a fully synthesized list', () => {
		expect(
			EpisodesResponseSchema.parse({ items: [placeholderRow], source: 'synthesized', provisional: false })
		).toBeTruthy();
	});

	it('rejects an unknown source value', () => {
		expect(() => EpisodesResponseSchema.parse({ items: [], source: 'anilist', provisional: false })).toThrow();
	});

	it('rejects a missing source', () => {
		expect(() => EpisodesResponseSchema.parse({ items: [], provisional: false })).toThrow();
	});

	// Always present, always a boolean - the two meanings of `synthesized` are
	// only distinguishable through it.
	it('rejects a missing provisional flag', () => {
		expect(() => EpisodesResponseSchema.parse({ items: [], source: 'synthesized' })).toThrow();
	});

	it('parses a provisional placeholder list', () => {
		const parsed = EpisodesResponseSchema.parse({
			items: [placeholderRow],
			source: 'synthesized',
			provisional: true
		});
		expect(parsed.provisional).toBe(true);
	});

	it('keeps settled and provisional synthesized lists distinguishable', () => {
		const settled = EpisodesResponseSchema.parse({ items: [], source: 'synthesized', provisional: false });
		const transient = EpisodesResponseSchema.parse({ items: [], source: 'synthesized', provisional: true });
		expect(settled.provisional).toBe(false);
		expect(transient.provisional).toBe(true);
	});
});

describe('ScheduleResponseSchema', () => {
	const fixture = {
		items: [{ episode: 5, airingAt: 1783958400, anime: ANIME, unexpectedKey: 'ignored' }],
		unexpectedKey: 'ignored'
	};

	it('parses a schedule response with the anime nested', () => {
		const parsed = ScheduleResponseSchema.parse(fixture);
		expect(parsed.items[0].anime.title.romaji).toBe('Death Note');
	});

	it('rejects the old flattened row', () => {
		expect(() =>
			ScheduleResponseSchema.parse({
				items: [{ id: 42, airingAt: 1783958400, episode: 5, animeId: 1, title: 'Death Note' }]
			})
		).toThrow();
	});

	it('does not require pageInfo', () => {
		expect(ScheduleResponseSchema.parse({ items: [] })).toBeTruthy();
	});
});

const HISTORY_ROW = {
	animeId: 1535,
	episode: 5,
	positionSeconds: 320,
	durationSeconds: 1400,
	completed: false,
	updatedAt: '2026-07-01T00:00:00.000Z',
	unexpectedKey: 'ignored'
};

describe('UserResponseSchema', () => {
	it('parses the wrapped three-field user', () => {
		const fixture = {
			user: { id: 'user_1', email: 'test@example.com', name: 'Ada', unexpectedKey: 'ignored' },
			unexpectedKey: 'ignored'
		};
		expect(UserResponseSchema.parse(fixture)).toBeTruthy();
	});

	it('rejects the old flat user payload', () => {
		expect(() =>
			UserResponseSchema.parse({ id: 'user_1', email: 'a@b.c', username: 'ada', avatarUrl: null })
		).toThrow();
	});
});

describe('HistoryResponseSchema', () => {
	it('parses the items envelope with no anime field', () => {
		const parsed = HistoryResponseSchema.parse({ items: [HISTORY_ROW] });
		expect(parsed.items[0].updatedAt).toBe('2026-07-01T00:00:00.000Z');
	});

	it('accepts a null durationSeconds', () => {
		expect(
			HistoryResponseSchema.parse({ items: [{ ...HISTORY_ROW, durationSeconds: null }] })
		).toBeTruthy();
	});

	it('rejects the old row shape', () => {
		expect(() =>
			HistoryResponseSchema.parse({
				items: [
					{
						id: 'hist_1',
						animeId: 1,
						episodeNumber: 5,
						progressSec: 320,
						durationSec: 1400,
						completed: false,
						category: 'sub',
						watchedAt: '2026-07-01T00:00:00.000Z'
					}
				],
				page: 1
			})
		).toThrow();
	});
});

describe('ContinueResponseSchema', () => {
	it('parses a hydrated row', () => {
		const parsed = ContinueResponseSchema.parse({ items: [{ ...HISTORY_ROW, anime: ANIME }] });
		expect(parsed.items[0].anime?.title.romaji).toBe('Death Note');
	});

	// Ids are never validated on write, so this is a normal row, not an error.
	it('parses a row whose anime could not be resolved', () => {
		const parsed = ContinueResponseSchema.parse({ items: [{ ...HISTORY_ROW, anime: null }] });
		expect(parsed.items[0].anime).toBeNull();
	});

	it('requires the anime key to be present, even as null', () => {
		expect(() => ContinueResponseSchema.parse({ items: [HISTORY_ROW] })).toThrow();
	});
});

describe('FavoritesResponseSchema', () => {
	const row = { animeId: 1535, createdAt: '2026-07-01T00:00:00.000Z', anime: ANIME };

	it('parses the items envelope with createdAt', () => {
		expect(FavoritesResponseSchema.parse({ items: [row] })).toBeTruthy();
	});

	it('parses an unresolvable favorite', () => {
		const parsed = FavoritesResponseSchema.parse({ items: [{ ...row, anime: null }] });
		expect(parsed.items[0].anime).toBeNull();
	});

	it('rejects the old addedAt row', () => {
		expect(() =>
			FavoritesResponseSchema.parse({ items: [{ animeId: 1, addedAt: null }] })
		).toThrow();
	});
});

describe('FavoriteStatusSchema', () => {
	it('parses { favorite: false } as a normal answer', () => {
		expect(FavoriteStatusSchema.parse({ favorite: false }).favorite).toBe(false);
	});

	it('rejects the old { isFavorite } shape', () => {
		expect(() => FavoriteStatusSchema.parse({ isFavorite: true })).toThrow();
	});
});

describe('EmbedsResponseSchema', () => {
	const server = {
		id: 'megaplay',
		label: 'Primary',
		order: 1,
		url: 'https://megaplay.buzz/stream/ani/1535/2/sub?t=120',
		origin: 'https://megaplay.buzz',
		capabilities: { resume: true, progressEvents: true, dub: true },
		unexpectedKey: 'ignored'
	};

	it('parses the servers envelope', () => {
		expect(EmbedsResponseSchema.parse({ servers: [server] })).toBeTruthy();
	});

	it('parses a server with no label and no known origin', () => {
		const vidnest = { ...server, id: 'vidnest', label: null, origin: null };
		const parsed = EmbedsResponseSchema.parse({ servers: [vidnest] });
		expect(parsed.servers[0].origin).toBeNull();
		expect(parsed.servers[0].label).toBeNull();
	});

	// A shorter list is normal: MAL-keyed providers drop out when the id lookup
	// misses, and non-dub providers drop out for category=dub.
	it('parses an empty server list', () => {
		expect(EmbedsResponseSchema.parse({ servers: [] }).servers).toEqual([]);
	});

	// Backends before 2.1.0 do not send `sandbox`; those servers stay sandboxed.
	it('defaults a missing sandbox flag to true', () => {
		const parsed = EmbedsResponseSchema.parse({ servers: [server] });
		expect(parsed.servers[0].capabilities.sandbox).toBe(true);
	});

	it('keeps sandbox: false from the backend', () => {
		const unsandboxed = { ...server, capabilities: { ...server.capabilities, sandbox: false } };
		const parsed = EmbedsResponseSchema.parse({ servers: [unsandboxed] });
		expect(parsed.servers[0].capabilities.sandbox).toBe(false);
	});

	it('rejects a server missing its capability flags', () => {
		const { capabilities, ...withoutCaps } = server;
		expect(() => EmbedsResponseSchema.parse({ servers: [withoutCaps] })).toThrow();
	});
});

describe('SkipTimesSchema', () => {
	it('parses a live-shaped body with float seconds', () => {
		const parsed = SkipTimesSchema.parse({
			op: { startTime: 64.286, endTime: 152.812 },
			ed: { startTime: 1354.451, endTime: 1446.454 },
			recap: null,
			episodeLength: 1447.044
		});
		expect(parsed.op?.startTime).toBe(64.286);
		expect(parsed.recap).toBeNull();
	});

	it('parses an all-null body, which is a successful answer', () => {
		expect(
			SkipTimesSchema.parse({ op: null, ed: null, recap: null, episodeLength: null })
		).toBeTruthy();
	});

	it('rejects the old tuple shape', () => {
		expect(() => SkipTimesSchema.parse({ skipIntro: [0, 90], skipOutro: [1380, 1420] })).toThrow();
	});
});
