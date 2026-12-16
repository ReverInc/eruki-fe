import { describe, expect, it } from 'vitest';
import { altTitle, infoHref, mainTitle } from './title.ts';

describe('title helpers', () => {
	const frieren = { romaji: 'Sousou no Frieren', english: "Frieren: Beyond Journey's End" };

	it('prefers the English title and keeps romaji as the alternative', () => {
		expect(mainTitle(frieren)).toBe("Frieren: Beyond Journey's End");
		expect(altTitle(frieren)).toBe('Sousou no Frieren');
	});

	it('falls back to romaji and drops a repeated alternative', () => {
		expect(mainTitle({ romaji: 'Monster', english: null })).toBe('Monster');
		expect(altTitle({ romaji: 'Monster', english: null })).toBeNull();
		expect(altTitle({ romaji: 'Monster', english: 'MONSTER' })).toBeNull();
		expect(mainTitle({ romaji: 'Mushishi', english: '  ' })).toBe('Mushishi');
	});

	it('links to the title page with a romaji slug', () => {
		expect(infoHref({ id: 154587, title: frieren })).toBe('/info/154587/sousou-no-frieren');
	});
});
