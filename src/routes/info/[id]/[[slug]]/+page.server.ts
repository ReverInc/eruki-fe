import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getAnimeInfo } from '$lib/api/endpoints/anime';
import { ApiError } from '$lib/api/client';

export const load: PageServerLoad = async ({ params, fetch }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id)) {
		error(404, 'Not found');
	}

	try {
		const info = await getAnimeInfo({ fetch }, id);
		return { info };
	} catch (err) {
		if (err instanceof ApiError && err.status === 404) {
			error(404, 'Anime not found');
		}
		error(502, 'Upstream unavailable');
	}
};
