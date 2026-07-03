import { z } from 'zod';

export const UserInfoSchema = z.looseObject({
	id: z.string(),
	email: z.string(),
	username: z.string(),
	avatarUrl: z.string().nullable()
});

export const ContinueItemSchema = z.looseObject({
	animeId: z.number(),
	episodeNumber: z.number(),
	progressSec: z.number(),
	category: z.string(),
	title: z.string(),
	coverImage: z.string().nullable()
});

const AnimeSummarySchema = z.looseObject({
	title: z.looseObject({ romaji: z.string() }),
	coverImage: z.string().nullable()
});

export const FavoriteItemSchema = z.looseObject({
	animeId: z.number(),
	addedAt: z.string().nullable(),
	anime: AnimeSummarySchema.optional()
});

export const HistoryItemSchema = z.looseObject({
	id: z.string(),
	animeId: z.number(),
	episodeNumber: z.number(),
	progressSec: z.number(),
	durationSec: z.number().nullable(),
	completed: z.boolean(),
	category: z.string(),
	watchedAt: z.string().nullable(),
	anime: AnimeSummarySchema.optional()
});

export const HistoryResponseSchema = z.looseObject({
	items: z.array(HistoryItemSchema),
	page: z.number()
});

export const AuthProvidersSchema = z.looseObject({
	google: z.boolean(),
	discord: z.boolean()
});

export type UserInfo = z.infer<typeof UserInfoSchema>;
export type ContinueItem = z.infer<typeof ContinueItemSchema>;
export type FavoriteItem = z.infer<typeof FavoriteItemSchema>;
export type HistoryItem = z.infer<typeof HistoryItemSchema>;
export type HistoryResponse = z.infer<typeof HistoryResponseSchema>;
export type AuthProviders = z.infer<typeof AuthProvidersSchema>;
