import { sanitizeDuration, sanitizePosition } from '#lib/domain/progress.ts';
import { apiGet, apiSend, type Ctx } from '../client';
import {
	ContinueResponseSchema,
	FavoriteStatusSchema,
	FavoritesResponseSchema,
	HistoryResponseSchema,
	RemovedSchema,
	SavedSchema,
	UserResponseSchema
} from '../schemas/user';

export interface PutHistoryBody {
	animeId: number;
	episode: number;
	positionSeconds: number;
	durationSeconds?: number | null;
	completed?: boolean;
	providerId?: string | null;
}

export function getMe(ctx: Ctx) {
	return apiGet(ctx, '/api/user/me', UserResponseSchema, { auth: true });
}

export function getContinue(ctx: Ctx) {
	return apiGet(ctx, '/api/user/continue', ContinueResponseSchema, { auth: true });
}

export function getFavorites(ctx: Ctx) {
	return apiGet(ctx, '/api/user/favorites', FavoritesResponseSchema, { auth: true });
}

export function getFavorite(ctx: Ctx, animeId: number) {
	return apiGet(ctx, `/api/user/favorites/${animeId}`, FavoriteStatusSchema, { auth: true });
}

/** Idempotent: re-adding leaves the original `createdAt`, so it does not bump to the top. */
export function addFavorite(ctx: Ctx, animeId: number) {
	return apiSend(ctx, `/api/user/favorites/${animeId}`, SavedSchema, { method: 'PUT' });
}

/** Idempotent: removing an absent entry still answers `{ removed: true }`. */
export function removeFavorite(ctx: Ctx, animeId: number) {
	return apiSend(ctx, `/api/user/favorites/${animeId}`, RemovedSchema, { method: 'DELETE' });
}

export function putHistory(ctx: Ctx, body: PutHistoryBody) {
	const durationSeconds = sanitizeDuration(body.durationSeconds);
	const positionSeconds = sanitizePosition(body.positionSeconds, durationSeconds);
	if (positionSeconds === null) {
		return Promise.reject(
			new RangeError(`positionSeconds ${body.positionSeconds} is implausible, not sent`)
		);
	}
	return apiSend(ctx, '/api/user/history', SavedSchema, {
		method: 'PUT',
		body: { ...body, positionSeconds, durationSeconds }
	});
}

/** Most recent 50 rows. No paging, and no `anime` - see history-service. */
export function getHistory(ctx: Ctx) {
	return apiGet(ctx, '/api/user/history', HistoryResponseSchema, { auth: true });
}
