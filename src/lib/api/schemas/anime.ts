import { z } from 'zod';

/**
 * Shapes mirror `eruki-be/docs/api.md` "Core types". Every list route answers
 * `{ items, pageInfo }`; `/api/anime/:id` answers a bare object; the schedule
 * and episode routes answer `items` with no `pageInfo`.
 */

export const PageInfoSchema = z.looseObject({
	page: z.number(),
	perPage: z.number(),
	hasNextPage: z.boolean()
});

export const AnimeSchema = z.looseObject({
	id: z.number(),
	malId: z.number().nullable(),
	title: z.looseObject({
		romaji: z.string(),
		english: z.string().nullable(),
		native: z.string().nullable()
	}),
	description: z.string().nullable(),
	coverImage: z.string().nullable(),
	/** Every AniList size; absent from APIs older than eruki-be PR 1. */
	covers: z
		.looseObject({
			extraLarge: z.string().nullable(),
			large: z.string().nullable(),
			medium: z.string().nullable()
		})
		.optional(),
	coverColor: z.string().nullable(),
	bannerImage: z.string().nullable(),
	format: z.string().nullable(),
	status: z.string().nullable(),
	episodes: z.number().nullable(),
	duration: z.number().nullable(),
	season: z.string().nullable(),
	seasonYear: z.number().nullable(),
	genres: z.array(z.string()),
	meanScore: z.number().nullable(),
	popularity: z.number().nullable(),
	isAdult: z.boolean(),
	studios: z.array(z.string()),
	nextAiringEpisode: z
		.looseObject({
			episode: z.number(),
			airingAt: z.number()
		})
		.nullable()
});

export const AnimeListResponseSchema = z.looseObject({
	items: z.array(AnimeSchema),
	pageInfo: PageInfoSchema
});

export const RelationSchema = z.looseObject({
	id: z.number(),
	relationType: z.string(),
	title: z.string(),
	coverImage: z.string().nullable(),
	format: z.string().nullable()
});

export const RecommendationSchema = z.looseObject({
	id: z.number(),
	title: z.string(),
	coverImage: z.string().nullable(),
	meanScore: z.number().nullable()
});

const { id, title, coverImage, coverColor } = AnimeSchema.shape;

/** Only what a poster needs, because the browser keeps these. */
export const SuggestionSchema = z.object({
	anime: z.object({ id, title, coverImage, coverColor }),
	/** The title in the visitor's library that speaks for this one most. */
	because: z.object({ id, title })
});

export const SuggestionsResponseSchema = z.looseObject({
	items: z.array(SuggestionSchema)
});

export const CharacterSchema = z.looseObject({
	id: z.number(),
	name: z.string(),
	image: z.string().nullable(),
	role: z.string(),
	voiceActor: z
		.looseObject({
			id: z.number(),
			name: z.string(),
			image: z.string().nullable()
		})
		.nullable()
});

export const AnimeDetailSchema = AnimeSchema.extend({
	tags: z.array(z.string()),
	trailer: z
		.looseObject({
			id: z.string(),
			site: z.string()
		})
		.nullable(),
	relations: z.array(RelationSchema),
	recommendations: z.array(RecommendationSchema),
	characters: z.array(CharacterSchema)
});

/**
 * `filler` and `recap` are tri-state on purpose: `null` means Jikan never
 * described the episode at all, which is not the same as Jikan saying "no".
 * See api.md's warning - never coerce `null` to `false`.
 */
export const EpisodeSchema = z.looseObject({
	number: z.number(),
	title: z.string().nullable(),
	titleJapanese: z.string().nullable(),
	aired: z.string().nullable(),
	filler: z.boolean().nullable(),
	recap: z.boolean().nullable(),
	score: z.number().nullable(),
	/** An https still from the episode. Absent from older APIs. */
	image: z.string().nullable().optional(),
	/** A plain-text episode summary. Absent from older APIs. */
	overview: z.string().nullable().optional(),
	/** False for an announced episode that has not aired. Absent from older APIs. */
	hasAired: z.boolean().optional(),
	/** Unix seconds of the broadcast, when the schedule knows it. */
	airingAt: z.number().nullable().optional()
});

export const EPISODE_SOURCES = ['anizip', 'jikan', 'synthesized', 'mixed'] as const;

/**
 * `provisional` splits `synthesized` into its two very different meanings:
 * `false` means Jikan genuinely has nothing to say (no MAL id, or nothing has
 * aired) - a settled answer. `true` means episodes have aired and Jikan still
 * returned no usable rows, so the numbered placeholders are a symptom of a
 * transient upstream failure, not the episode list. The backend caches that
 * case for ~60 s instead of 12 h, so the right response is "ask again shortly".
 */
export const EpisodesResponseSchema = z.looseObject({
	items: z.array(EpisodeSchema),
	source: z.enum(EPISODE_SOURCES),
	provisional: z.boolean()
});

/** One title of a series, in watch order. */
export const SeriesEntrySchema = z.looseObject({
	id: z.number(),
	title: AnimeSchema.shape.title,
	coverImage: z.string().nullable(),
	coverColor: z.string().nullable(),
	format: z.string().nullable(),
	status: z.string().nullable(),
	season: z.string().nullable(),
	seasonYear: z.number().nullable(),
	episodes: z.number().nullable(),
	/** False for a film or special: it belongs in the order, but has no page here. */
	available: z.boolean()
});

export const SeriesResponseSchema = z.looseObject({ items: z.array(SeriesEntrySchema) });

export const ScheduleItemSchema = z.looseObject({
	episode: z.number(),
	airingAt: z.number(),
	anime: AnimeSchema
});

export const ScheduleResponseSchema = z.looseObject({
	items: z.array(ScheduleItemSchema)
});

/** What is out for a title already in this browser's history. */
export const TitleUpdateSchema = z.looseObject({
	id: z.number(),
	status: z.string().nullable(),
	/** The newest episode out, 0 when none is. */
	aired: z.number(),
	airedAt: z.number().nullable(),
	coverColor: z.string().nullable(),
	bannerImage: z.string().nullable(),
	sequel: z
		.looseObject({
			id: z.number(),
			title: AnimeSchema.shape.title,
			coverImage: z.string().nullable(),
			coverColor: z.string().nullable(),
			bannerImage: z.string().nullable(),
			aired: z.number(),
			nextAiringEpisode: AnimeSchema.shape.nextAiringEpisode
		})
		.nullable()
});

export const TitleUpdatesResponseSchema = z.looseObject({ items: z.array(TitleUpdateSchema) });

export type PageInfo = z.infer<typeof PageInfoSchema>;
export type Anime = z.infer<typeof AnimeSchema>;
export type AnimeListResponse = z.infer<typeof AnimeListResponseSchema>;
export type AnimeDetail = z.infer<typeof AnimeDetailSchema>;
export type Suggestion = z.infer<typeof SuggestionSchema>;
export type Relation = z.infer<typeof RelationSchema>;
export type Recommendation = z.infer<typeof RecommendationSchema>;
export type SeriesEntry = z.infer<typeof SeriesEntrySchema>;
export type Character = z.infer<typeof CharacterSchema>;
export type Episode = z.infer<typeof EpisodeSchema>;
export type EpisodesResponse = z.infer<typeof EpisodesResponseSchema>;
export type EpisodeSource = (typeof EPISODE_SOURCES)[number];
export type ScheduleItem = z.infer<typeof ScheduleItemSchema>;
export type TitleUpdate = z.infer<typeof TitleUpdateSchema>;
