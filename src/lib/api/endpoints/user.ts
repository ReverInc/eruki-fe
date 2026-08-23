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

/** Above this the server answers 400 "positionSeconds is implausible". */
export const MAX_POSITION_SECONDS = 86400;

export interface PutHistoryBody {
	animeId: number;
	episode: number;
	positionSeconds: number;
	durationSeconds?: number | null;
	completed?: boolean;
	providerId?: string | null;
}

/**
 * Progress arrives from a third-party iframe and cannot be trusted. The server
 * bounds it twice and the second bound is silent: a position past
 * `durationSeconds` is clamped down and still answers `saved: true`, so a bad
 * `currentTime` corrupts the row without erroring (verified live - 5000 against
 * a duration of 1447 reads back as 1447).
 *
 * Clamping here keeps the stored value honest, and returning `null` for a value
 * that is still implausible afterwards lets the caller drop the write instead of
 * spending a request on a guaranteed 400.
 */
export function sanitizePosition(
	positionSeconds: number,
	durationSeconds?: number | null
): number | null {
	if (!Number.isFinite(positionSeconds) || positionSeconds < 0) return null;
	const floored = Math.floor(positionSeconds);
	const clamped =
		durationSeconds != null && durationSeconds > 0
			? Math.min(floored, Math.floor(durationSeconds))
			: floored;
	return clamped > MAX_POSITION_SECONDS ? null : clamped;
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

/**
 * The contract types `durationSeconds` as a POSITIVE int or null, and rejects
 * the whole body otherwise. Providers report `duration: 0` before metadata
 * loads (observed live from tryembed), so a zero has to become "unknown"
 * rather than a guaranteed 400.
 */
export function sanitizeDuration(durationSeconds?: number | null): number | null {
	if (durationSeconds == null || !Number.isFinite(durationSeconds)) return null;
	const floored = Math.floor(durationSeconds);
	return floored > 0 ? floored : null;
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
