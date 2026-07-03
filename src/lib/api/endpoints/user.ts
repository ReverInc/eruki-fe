import { z } from 'zod';
import { apiGet, apiSend, type Ctx } from '../client';
import { ContinueItemSchema, FavoriteItemSchema, HistoryResponseSchema, UserInfoSchema } from '../schemas/user';

const OkSchema = z.looseObject({ ok: z.boolean() });
const IsFavoriteSchema = z.looseObject({ isFavorite: z.boolean() });

export interface PostHistoryBody {
	animeId: number;
	episodeNumber: number;
	progressSec: number;
	durationSec?: number;
	completed?: boolean;
	category: string;
}

export function getMe(ctx: Ctx) {
	return apiGet(ctx, '/api/user/me', UserInfoSchema, { credentials: 'include' });
}

export function getContinue(ctx: Ctx) {
	return apiGet(ctx, '/api/user/continue', z.array(ContinueItemSchema), { credentials: 'include' });
}

export function getFavorites(ctx: Ctx) {
	return apiGet(ctx, '/api/user/favorites', z.array(FavoriteItemSchema), { credentials: 'include' });
}

export function getFavorite(ctx: Ctx, animeId: number) {
	return apiGet(ctx, `/api/user/favorites/${animeId}`, IsFavoriteSchema, { credentials: 'include' });
}

export function toggleFavorite(ctx: Ctx, animeId: number) {
	return apiSend(ctx, `/api/user/favorites/${animeId}`, IsFavoriteSchema, { method: 'POST' });
}

export function postHistory(ctx: Ctx, body: PostHistoryBody) {
	return apiSend(ctx, '/api/user/history', OkSchema, { method: 'POST', body });
}

export function getHistory(ctx: Ctx, page = 1) {
	return apiGet(ctx, `/api/user/history?page=${page}`, HistoryResponseSchema, { credentials: 'include' });
}
