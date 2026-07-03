import { describe, expect, it } from 'vitest';
import { slugify } from './slug';

describe('slugify', () => {
	it('lowercases and hyphenates', () => expect(slugify('Death Note')).toBe('death-note'));
	it('collapses punctuation runs', () =>
		expect(slugify('Re:ZERO -Starting Life in Another World- Season 4')).toBe(
			're-zero-starting-life-in-another-world-season-4'
		));
	it('strips diacritics', () => expect(slugify('Pokémon Horizons')).toBe('pokemon-horizons'));
	it('handles symbols-only input', () => expect(slugify('∞∞∞')).toBe('title'));
	it('trims edge hyphens', () => expect(slugify('--BanG Dream!--')).toBe('bang-dream'));
});
