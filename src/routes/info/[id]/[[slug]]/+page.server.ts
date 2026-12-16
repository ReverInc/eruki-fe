import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getAnimeDetail } from '#lib/api/endpoints/anime.ts';
import { ApiError } from '#lib/api/client.ts';
import { loadEpisodes } from '#lib/features/watch/load-episodes.ts';

/**
 * Detail is fast and cached; episodes depend on Jikan and can take many seconds
 * or fail. Only the detail is awaited, so the page renders as soon as it
 * arrives. `episodes` is returned as a promise that SvelteKit streams to the
 * client; it never rejects (see `loadEpisodes`), so a failure becomes a retry
 * prompt on the page rather than a failed navigation.
 */
export const load: PageServerLoad = async ({ params, fetch, setHeaders }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id)) {
		error(404, 'Not found');
	}

	const episodes = loadEpisodes({ fetch }, id);

	let detail;
	try {
		detail = await getAnimeDetail({ fetch }, id);
	} catch (err) {
		if (err instanceof ApiError && err.status === 404) {
			error(404, 'Anime not found');
		}
		error(502, 'Upstream unavailable');
	}

	// Kept short: the streamed episodes can fail, and a cached page replays that
	// failure until it expires.
	setHeaders({ 'cache-control': 'public, s-maxage=600, stale-while-revalidate=3600' });

	return { detail, episodes };
};
