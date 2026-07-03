import { z } from 'zod';

export const TrendingAnimeSchema = z.looseObject({
	id: z.number(),
	title: z.string(),
	titleNative: z.string().nullable(),
	coverImage: z.string().nullable(),
	bannerImage: z.string().nullable(),
	type: z.string(),
	status: z.string(),
	score: z.number().nullable(),
	episodes: z.number().nullable(),
	duration: z.number().nullable(),
	description: z.string().nullable(),
	genres: z.array(z.string()),
	studios: z.array(z.string())
});

export const TrendingResponseSchema = z.looseObject({
	items: z.array(TrendingAnimeSchema),
	hasMore: z.boolean()
});

export const ScheduleItemSchema = z.looseObject({
	id: z.number(),
	airingAt: z.number(),
	episode: z.number(),
	animeId: z.number(),
	title: z.string(),
	titleNative: z.string().nullable(),
	coverImage: z.string().nullable(),
	format: z.string().nullable(),
	score: z.number().nullable(),
	episodes: z.number().nullable()
});

export const ScheduleResponseSchema = z.looseObject({
	items: z.array(ScheduleItemSchema)
});

export const AnimeInfoSchema = z.looseObject({
	id: z.number(),
	title: z.looseObject({
		romaji: z.string(),
		english: z.string().nullable(),
		native: z.string().nullable()
	}),
	description: z.string().nullable(),
	type: z.string(),
	status: z.string(),
	episodesCount: z.number().nullable(),
	durationMin: z.number().nullable(),
	season: z.string().nullable(),
	seasonYear: z.number().nullable(),
	averageScore: z.number().nullable(),
	popularity: z.number().nullable(),
	coverImage: z.string().nullable(),
	bannerImage: z.string().nullable(),
	genres: z.array(z.string()),
	studios: z.array(z.string()),
	tags: z.array(z.string()),
	countryOfOrigin: z.string().nullable(),
	isAdult: z.boolean(),
	officialSite: z.string().nullable(),
	malId: z.number().nullable(),
	trailerUrl: z.string().nullable(),
	synonyms: z.array(z.string()),
	source: z.string().nullable(),
	nextAiringEpisode: z
		.looseObject({
			episode: z.number(),
			airingAt: z.number()
		})
		.nullable()
		.optional(),
	lastSyncedAt: z.string()
});

export const EpisodeItemSchema = z.looseObject({
	number: z.number(),
	title: z.string(),
	hasSub: z.boolean(),
	hasDub: z.boolean(),
	token: z.string().optional(),
	thumbnail: z.string().nullable().optional(),
	airdate: z.string().nullable().optional(),
	description: z.string().nullable().optional()
});

export const RelatedAnimeSchema = z.looseObject({
	id: z.number(),
	title: z.string(),
	format: z.string().nullable(),
	seasonYear: z.number().nullable(),
	coverImage: z.string().nullable(),
	relationType: z.string(),
	isCurrent: z.boolean().optional()
});

export const AnimeInfoResponseSchema = z.looseObject({
	anime: AnimeInfoSchema,
	episodes: z.array(EpisodeItemSchema),
	seasons: z.array(RelatedAnimeSchema)
});

export type TrendingAnime = z.infer<typeof TrendingAnimeSchema>;
export type AnimeInfo = z.infer<typeof AnimeInfoSchema>;
export type EpisodeItem = z.infer<typeof EpisodeItemSchema>;
export type RelatedAnime = z.infer<typeof RelatedAnimeSchema>;
export type ScheduleItem = z.infer<typeof ScheduleItemSchema>;
