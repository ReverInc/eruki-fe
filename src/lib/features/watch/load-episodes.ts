import { getEpisodes } from '#lib/api/endpoints/anime.ts';
import type { Ctx } from '#lib/api/client.ts';
import type { Episode, EpisodeSource } from '#lib/api/schemas/anime.ts';

export interface EpisodesResult {
	items: Episode[];
	source: EpisodeSource;
	/**
	 * `synthesized` + `provisional` means a transient upstream failure produced
	 * these placeholders; they are not the episode list.
	 */
	provisional: boolean;
	failed: boolean;
}

/** Longer than the API's own 10 s upstream budget is never worth waiting for. */
const EPISODES_DEADLINE_MS = 12_000;

/**
 * Episodes are slow and flaky (Jikan) while the detail is fast, so a page load
 * starts this without awaiting it and returns the promise: SvelteKit streams it
 * to the client after the first paint. It never rejects - a failure is reported
 * as `failed: true` so the page can offer a retry instead of pretending the
 * anime has no episodes.
 */
export async function loadEpisodes(
	ctx: Ctx,
	id: number,
	deadlineMs = EPISODES_DEADLINE_MS
): Promise<EpisodesResult> {
	try {
		const res = await getEpisodes(ctx, id, { signal: AbortSignal.timeout(deadlineMs) });
		return { items: res.items, source: res.source, provisional: res.provisional, failed: false };
	} catch {
		return { items: [], source: 'synthesized', provisional: false, failed: true };
	}
}
