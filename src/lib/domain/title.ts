import { slugify } from './slug.ts';

type Titles = { romaji: string; english: string | null };

/** The name shown first: English when AniList has one, romaji otherwise. */
export function mainTitle(title: Titles): string {
	return title.english?.trim() || title.romaji;
}

/** The second name under the first, or null when it would repeat it. */
export function altTitle(title: Titles): string | null {
	const main = mainTitle(title);
	return main.toLowerCase() === title.romaji.toLowerCase() ? null : title.romaji;
}

/** The title page. Posters and search results open this, never /watch. */
export function infoHref(anime: { id: number; title: Titles }): string {
	return `/info/${anime.id}/${slugify(anime.title.romaji)}`;
}
