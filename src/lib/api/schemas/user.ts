import { z } from 'zod';
import { AnimeSchema } from './anime';

/**
 * Shapes mirror `eruki-be/docs/api.md` "User". Every list under `/api/user/*`
 * is `{ items }` with no `pageInfo` - these are bounded, not paged.
 *
 * Anime ids in this section are never validated against AniList on write, so
 * `anime` comes back `null` for an id that cannot be resolved. That is a normal
 * row, not an error.
 */

export const UserResponseSchema = z.looseObject({
	user: z.looseObject({
		id: z.string(),
		email: z.string(),
		name: z.string()
	})
});

export const HistoryItemSchema = z.looseObject({
	animeId: z.number(),
	episode: z.number(),
	positionSeconds: z.number(),
	durationSeconds: z.number().nullable(),
	completed: z.boolean(),
	updatedAt: z.string()
});

/** Most recent 50 rows, newest `updatedAt` first. Deliberately NOT hydrated. */
export const HistoryResponseSchema = z.looseObject({
	items: z.array(HistoryItemSchema)
});

export const ContinueItemSchema = HistoryItemSchema.extend({
	anime: AnimeSchema.nullable()
});

/** One row per anime - the most recently touched episode of each, 20 max. */
export const ContinueResponseSchema = z.looseObject({
	items: z.array(ContinueItemSchema)
});

export const FavoriteItemSchema = z.looseObject({
	animeId: z.number(),
	createdAt: z.string(),
	anime: AnimeSchema.nullable()
});

/** Newest `createdAt` first, capped at 100 rows, no pagination. */
export const FavoritesResponseSchema = z.looseObject({
	items: z.array(FavoriteItemSchema)
});

/** Always 200 - a non-favorite is `{ favorite: false }`, not a 404. */
export const FavoriteStatusSchema = z.looseObject({ favorite: z.boolean() });

export const SavedSchema = z.looseObject({ saved: z.boolean() });
export const RemovedSchema = z.looseObject({ removed: z.boolean() });

export type UserResponse = z.infer<typeof UserResponseSchema>;
export type HistoryItem = z.infer<typeof HistoryItemSchema>;
export type HistoryResponse = z.infer<typeof HistoryResponseSchema>;
export type ContinueItem = z.infer<typeof ContinueItemSchema>;
export type ContinueResponse = z.infer<typeof ContinueResponseSchema>;
export type FavoriteItem = z.infer<typeof FavoriteItemSchema>;
export type FavoritesResponse = z.infer<typeof FavoritesResponseSchema>;
