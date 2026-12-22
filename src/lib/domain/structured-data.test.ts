import { describe, expect, it } from 'vitest';
import type { Anime } from '#lib/api/schemas/anime.ts';
import { jsonLdScript, titleJsonLd } from './structured-data.ts';

const anime = {
	id: 1535,
	title: { english: 'Death Note', romaji: 'DEATH NOTE', native: 'デスノート' },
	description: 'Light Yagami finds a notebook.',
	coverImage: 'https://example.test/c.jpg',
	genres: ['Mystery', 'Thriller'],
	episodes: 37,
	seasonYear: 2006,
	studios: ['MADHOUSE']
} as unknown as Anime;

describe('titleJsonLd', () => {
	it('describes the title as a TVSeries without repeating its own name', () => {
		const d = titleJsonLd(anime, 'https://eruki.test/info/1535/death-note');
		expect(d).toMatchObject({
			'@type': 'TVSeries',
			name: 'Death Note',
			alternateName: ['デスノート'],
			numberOfEpisodes: 37,
			startDate: '2006',
			genre: ['Mystery', 'Thriller'],
			productionCompany: [{ '@type': 'Organization', name: 'MADHOUSE' }]
		});
		expect(d).not.toHaveProperty('aggregateRating');
	});
	it('leaves out what the catalogue does not know', () => {
		const d = titleJsonLd({ ...anime, episodes: null, studios: [], description: null } as Anime, 'u');
		expect(d).not.toHaveProperty('numberOfEpisodes');
		expect(d).not.toHaveProperty('productionCompany');
		expect(d).not.toHaveProperty('description');
	});
});

describe('jsonLdScript', () => {
	it('cannot close the script tag it sits in', () => {
		expect(jsonLdScript({ name: '</script><b>' })).not.toContain('</script>');
	});
});
