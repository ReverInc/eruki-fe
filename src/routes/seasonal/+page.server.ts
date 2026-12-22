import { redirect } from '@sveltejs/kit';
import { browseHref, readBrowse } from '#lib/domain/browse.ts';
import { currentSeason } from '#lib/domain/season.ts';
import type { PageServerLoad } from './$types';

/** The season list is part of Browse now; links to the old page still open the same season. */
export const load: PageServerLoad = ({ url }) => {
	const now = new Date();
	const { season, year, page } = readBrowse(url.searchParams, now);
	const airing = currentSeason(now);
	redirect(302, browseHref({ season: season ?? airing.season, year: year ?? airing.year, page }));
};
