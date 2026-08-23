import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getAnimeDetail, getEpisodes } from '$lib/api/endpoints/anime';
import { ApiError } from '$lib/api/client';

/**
 * The old backend answered `{ anime, episodes, seasons }` from one call. Detail
 * and episodes are now separate routes with separate cache lifetimes, so they
 * are fetched in parallel; episodes are allowed to fail on their own, because a
 * detail page without an episode list is still worth rendering.
 *
 * An episode failure is reported rather than flattened into an empty list:
 * intermittent Jikan failures are expected and usually clear on retry, so the
 * page offers one instead of pretending the anime has no episodes.
 */
export const load: PageServerLoad = async ({ params, fetch }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id)) {
		error(404, 'Not found');
	}

	const [detailResult, episodesResult] = await Promise.allSettled([
		getAnimeDetail({ fetch }, id),
		getEpisodes({ fetch }, id)
	]);

	if (detailResult.status === 'rejected') {
		const err = detailResult.reason;
		if (err instanceof ApiError && err.status === 404) {
			error(404, 'Anime not found');
		}
		error(502, 'Upstream unavailable');
	}

	const episodes =
		episodesResult.status === 'fulfilled'
			? {
					items: episodesResult.value.items,
					source: episodesResult.value.source,
					// `synthesized` + `provisional` means a transient upstream failure
					// produced these placeholders; they are not the episode list.
					provisional: episodesResult.value.provisional,
					failed: false
				}
			: { items: [], source: 'synthesized' as const, provisional: false, failed: true };

	return { detail: detailResult.value, episodes };
};
