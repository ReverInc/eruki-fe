import { describe, expect, it } from 'vitest';
import {
	AnimeInfoResponseSchema,
	ScheduleResponseSchema,
	TrendingResponseSchema
} from './anime';
import { StreamResponseSchema } from './stream';
import {
	AuthProvidersSchema,
	ContinueItemSchema,
	FavoriteItemSchema,
	HistoryResponseSchema,
	UserInfoSchema
} from './user';

describe('TrendingResponseSchema', () => {
	const fixture = {
		items: [
			{
				id: 1,
				title: 'Death Note',
				titleNative: 'デスノート',
				coverImage: 'https://example.com/cover.jpg',
				bannerImage: null,
				type: 'TV',
				status: 'FINISHED',
				score: 90,
				episodes: 37,
				duration: 23,
				description: 'A notebook that kills.',
				genres: ['Mystery', 'Thriller'],
				studios: ['Madhouse'],
				unexpectedKey: 'ignored'
			}
		],
		hasMore: true,
		unexpectedKey: 'ignored'
	};

	it('parses a trending response with unexpected extra keys', () => {
		expect(TrendingResponseSchema.parse(fixture)).toBeTruthy();
	});

	it('rejects when items is not an array', () => {
		expect(() => TrendingResponseSchema.parse({ ...fixture, items: 'not-an-array' })).toThrow();
	});
});

describe('ScheduleResponseSchema', () => {
	const fixture = {
		items: [
			{
				id: 42,
				airingAt: 1783958400,
				episode: 5,
				animeId: 1,
				title: 'Death Note',
				titleNative: 'デスノート',
				coverImage: null,
				format: 'TV',
				score: 90,
				episodes: 37,
				unexpectedKey: 'ignored'
			}
		],
		unexpectedKey: 'ignored'
	};

	it('parses a schedule response with unexpected extra keys', () => {
		expect(ScheduleResponseSchema.parse(fixture)).toBeTruthy();
	});
});

describe('AnimeInfoResponseSchema', () => {
	const fixture = {
		anime: {
			id: 1,
			title: { romaji: 'Death Note', english: 'Death Note', native: 'デスノート' },
			description: 'A notebook that kills.',
			type: 'TV',
			status: 'FINISHED',
			episodesCount: 37,
			durationMin: 23,
			season: 'FALL',
			seasonYear: 2006,
			averageScore: 90,
			popularity: 100000,
			coverImage: 'https://example.com/cover.jpg',
			bannerImage: null,
			genres: ['Mystery'],
			studios: ['Madhouse'],
			tags: ['Psychological'],
			countryOfOrigin: 'JP',
			isAdult: false,
			officialSite: null,
			malId: 1535,
			trailerUrl: null,
			synonyms: ['DN'],
			source: 'MANGA',
			nextAiringEpisode: null,
			lastSyncedAt: '2026-07-01T00:00:00.000Z',
			unexpectedKey: 'ignored'
		},
		episodes: [
			{
				number: 1,
				title: 'Rebirth',
				hasSub: true,
				hasDub: true,
				thumbnail: null,
				airdate: '2006-10-04',
				description: null,
				unexpectedKey: 'ignored'
			}
		],
		seasons: [
			{
				id: 1,
				title: 'Death Note',
				format: 'TV',
				seasonYear: 2006,
				coverImage: null,
				relationType: 'CURRENT',
				isCurrent: true,
				unexpectedKey: 'ignored'
			}
		],
		unexpectedKey: 'ignored'
	};

	it('parses an anime info response with unexpected extra keys', () => {
		expect(AnimeInfoResponseSchema.parse(fixture)).toBeTruthy();
	});
});

describe('StreamResponseSchema', () => {
	const fixture = {
		sources: [
			{
				url: 'https://cdn.example.com/master.m3u8',
				masterUrl: 'https://cdn.example.com/master.m3u8',
				type: 'hls',
				referer: 'https://megaplay.buzz/',
				cdnHost: 'cdn.example.com',
				ja3EgressRequired: false,
				unexpectedKey: 'ignored'
			}
		],
		subtitles: [
			{
				file: 'https://example.com/api/subtitle/id?url=x&ep=1',
				label: 'Indonesian',
				language: 'id',
				default: true,
				unexpectedKey: 'ignored'
			}
		],
		skipIntro: [0, 90],
		skipOutro: [1380, 1420],
		unexpectedKey: 'ignored'
	};

	it('parses a stream response with unexpected extra keys', () => {
		expect(StreamResponseSchema.parse(fixture)).toBeTruthy();
	});
});

describe('UserInfoSchema', () => {
	it('parses user info with unexpected extra keys', () => {
		const fixture = {
			id: 'user_1',
			email: 'test@example.com',
			username: 'testuser',
			avatarUrl: null,
			unexpectedKey: 'ignored'
		};
		expect(UserInfoSchema.parse(fixture)).toBeTruthy();
	});
});

describe('ContinueItemSchema', () => {
	it('parses a continue-watching item with unexpected extra keys', () => {
		const fixture = {
			animeId: 1,
			episodeNumber: 5,
			progressSec: 320,
			category: 'sub',
			title: 'Death Note',
			coverImage: null,
			unexpectedKey: 'ignored'
		};
		expect(ContinueItemSchema.parse(fixture)).toBeTruthy();
	});
});

describe('FavoriteItemSchema', () => {
	it('parses a favorite item with unexpected extra keys', () => {
		const fixture = {
			animeId: 1,
			addedAt: '2026-07-01T00:00:00.000Z',
			anime: { title: { romaji: 'Death Note' }, coverImage: null },
			unexpectedKey: 'ignored'
		};
		expect(FavoriteItemSchema.parse(fixture)).toBeTruthy();
	});
});

describe('HistoryResponseSchema', () => {
	it('parses a history response with unexpected extra keys', () => {
		const fixture = {
			items: [
				{
					id: 'hist_1',
					animeId: 1,
					episodeNumber: 5,
					progressSec: 320,
					durationSec: 1400,
					completed: false,
					category: 'sub',
					watchedAt: '2026-07-01T00:00:00.000Z',
					anime: { title: { romaji: 'Death Note' }, coverImage: null },
					unexpectedKey: 'ignored'
				}
			],
			page: 1,
			unexpectedKey: 'ignored'
		};
		expect(HistoryResponseSchema.parse(fixture)).toBeTruthy();
	});
});

describe('AuthProvidersSchema', () => {
	it('parses auth providers with unexpected extra keys', () => {
		const fixture = { google: true, discord: false, unexpectedKey: 'ignored' };
		expect(AuthProvidersSchema.parse(fixture)).toBeTruthy();
	});
});
