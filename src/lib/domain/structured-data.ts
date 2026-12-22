import type { Anime } from '#lib/api/schemas/anime.ts';
import { metaDescription } from './text.ts';
import { mainTitle } from './title.ts';

/**
 * schema.org TVSeries for a title page, so search engines can show it as a
 * series rather than a plain link. No aggregateRating: Google requires a
 * rating count with it, and the catalogue has only the mean score.
 */
export function titleJsonLd(anime: Anime, url: string): Record<string, unknown> {
	const name = mainTitle(anime.title);
	const alternates = [anime.title.romaji, anime.title.native].filter(
		(t): t is string => !!t && t.toLowerCase() !== name.toLowerCase()
	);
	const data: Record<string, unknown> = {
		'@context': 'https://schema.org',
		'@type': 'TVSeries',
		name,
		url
	};
	if (alternates.length) data.alternateName = alternates;
	const description = metaDescription(anime.description);
	if (description) data.description = description;
	if (anime.coverImage) data.image = anime.coverImage;
	if (anime.genres.length) data.genre = anime.genres;
	if (anime.episodes) data.numberOfEpisodes = anime.episodes;
	if (anime.seasonYear) data.startDate = String(anime.seasonYear);
	if (anime.studios.length) data.productionCompany = anime.studios.map((s) => ({ '@type': 'Organization', name: s }));
	return data;
}

/** JSON for an inline script tag: `<` is escaped so a title can't close the tag. */
export function jsonLdScript(data: Record<string, unknown>): string {
	return JSON.stringify(data).replace(/</g, '\\u003c');
}
