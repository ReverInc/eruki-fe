import { describe, expect, it } from 'vitest';
import { parseGenre } from './genres.ts';

describe('parseGenre', () => {
	it('accepts a listed genre exactly as AniList spells it', () => {
		expect(parseGenre('Slice of Life')).toBe('Slice of Life');
	});
	it('drops anything else, so the API never sees an unknown genre', () => {
		expect(parseGenre('slice of life')).toBeUndefined();
		expect(parseGenre('Hentai')).toBeUndefined();
		expect(parseGenre(null)).toBeUndefined();
	});
});
