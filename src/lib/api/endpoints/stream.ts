import { apiGet, type Ctx } from '../client';
import { StreamResponseSchema } from '../schemas/stream';

export function getStream(ctx: Ctx, id: number, ep: number, category: 'sub' | 'dub') {
	return apiGet(ctx, `/api/anime/${id}/ep/${ep}?category=${category}`, StreamResponseSchema);
}
