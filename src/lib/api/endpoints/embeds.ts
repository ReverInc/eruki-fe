import { apiGet, apiSend, type Ctx } from '../client';
import {
	EmbedsResponseSchema,
	ReportReceivedSchema,
	SkipTimesSchema
} from '../schemas/embeds';

export type Category = 'sub' | 'dub';

export interface EmbedParams {
	animeId: number;
	episode: number;
	category?: Category;
	/** Resume position in seconds; the server floors it and appends it only for providers with `capabilities.resume`. */
	t?: number;
}

function buildQuery(params: Record<string, string | number | undefined>): string {
	const usp = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) {
		if (value !== undefined) usp.set(key, String(value));
	}
	const qs = usp.toString();
	return qs ? `?${qs}` : '';
}

/**
 * `category` is a provider-list filter applied server-side, not an in-player
 * track switch: asking for dub drops every provider that cannot serve it, so
 * this has to resolve before an iframe is mounted.
 */
export function getEmbeds(ctx: Ctx, params: EmbedParams) {
	const query = buildQuery({
		animeId: params.animeId,
		episode: params.episode,
		category: params.category,
		t: params.t && params.t > 0 ? Math.floor(params.t) : undefined
	});
	return apiGet(ctx, `/api/embeds${query}`, EmbedsResponseSchema);
}

export function getSkipTimes(ctx: Ctx, animeId: number, episode: number) {
	const query = buildQuery({ animeId, episode });
	return apiGet(ctx, `/api/skip${query}`, SkipTimesSchema);
}

export interface ReportBody {
	animeId: number;
	episode: number;
	/** Must be a real provider id from /api/embeds. */
	providerId: string;
	category: Category;
	reason?: string;
}

/** Auth is optional - a signed-in reporter is recorded, anonymous is accepted. 20/hour. */
export function reportEmbed(ctx: Ctx, body: ReportBody) {
	return apiSend(ctx, '/api/report', ReportReceivedSchema, { method: 'POST', body });
}
