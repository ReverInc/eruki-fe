/**
 * AniList's genre list, minus Hentai (the platform hides adult titles). The
 * search endpoint takes one of these with a query; it has no genre browse.
 */
export const GENRES = [
	'Action',
	'Adventure',
	'Comedy',
	'Drama',
	'Ecchi',
	'Fantasy',
	'Horror',
	'Mahou Shoujo',
	'Mecha',
	'Music',
	'Mystery',
	'Psychological',
	'Romance',
	'Sci-Fi',
	'Slice of Life',
	'Sports',
	'Supernatural',
	'Thriller'
] as const;

export type Genre = (typeof GENRES)[number];

export function parseGenre(value: string | null): Genre | undefined {
	return (GENRES as readonly string[]).includes(value ?? '') ? (value as Genre) : undefined;
}
