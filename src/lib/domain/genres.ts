/** AniList's genre list, minus Hentai (the platform hides adult titles). */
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

/** AniList tags people pick a show by, out of the few hundred it has. Spelled as AniList spells them. */
export const THEMES = [
	'Anti-Hero',
	'Assassins',
	'Band',
	'Coming of Age',
	'Crime',
	'Cute Girls Doing Cute Things',
	'Cyberpunk',
	'Death Game',
	'Demons',
	'Detective',
	'Dragons',
	'Dungeon',
	'Dystopian',
	'Espionage',
	'Fake Relationship',
	'Family Life',
	'Food',
	'Found Family',
	'Historical',
	'Isekai',
	'Iyashikei',
	'Love Triangle',
	'Martial Arts',
	'Military',
	'Ninja',
	'Pirates',
	'Post-Apocalyptic',
	'Reincarnation',
	'Revenge',
	'Samurai',
	'School Club',
	'Space',
	'Super Power',
	'Survival',
	'Time Loop',
	'Time Manipulation',
	'Travel',
	'Urban Fantasy',
	'Vampire',
	'Video Games',
	'Villainess',
	'War',
	'Work',
	'Youkai'
] as const;

export type Genre = (typeof GENRES)[number];

export function parseGenre(value: string | null): Genre | undefined {
	return (GENRES as readonly string[]).includes(value ?? '') ? (value as Genre) : undefined;
}
