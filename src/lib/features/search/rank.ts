import type { Anime } from '#lib/api/schemas/anime.ts';

/**
 * AniList's SEARCH_MATCH ranks on text alone, so "attack" opens with Attack No.1
 * and Attacker You! ahead of Attack on Titan, and "one" mixes in every Onegai.
 * The API takes one sort, so this re-ranks a page of best-match results the
 * way people expect: how closely a title matches what was typed first, then
 * how popular it is. Pages are re-ranked one at a time; page 2 stays page 2.
 */

function normalize(text: string): string {
	return text
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^\p{L}\p{N}]+/gu, ' ')
		.trim();
}

/** 0 is the closest match. Whole words beat a word that only starts with the query. */
function tier(title: string, q: string): number {
	const t = normalize(title);
	if (!t || !q) return 4;
	if (t === q) return 0;
	if (t.startsWith(`${q} `)) return 1;
	if (` ${t} `.includes(` ${q} `)) return 2;
	if (` ${t}`.includes(` ${q}`)) return 3;
	return 4;
}

export function matchTier(anime: Pick<Anime, 'title'>, query: string): number {
	const q = normalize(query);
	const { english, romaji, native } = anime.title;
	return Math.min(...[english, romaji, native].map((t) => (t ? tier(t, q) : 4)));
}

export function rankByMatch<T extends Pick<Anime, 'title' | 'popularity'>>(items: T[], query: string): T[] {
	return items
		.map((anime, i) => ({ anime, i, tier: matchTier(anime, query) }))
		.sort((a, b) => a.tier - b.tier || (b.anime.popularity ?? 0) - (a.anime.popularity ?? 0) || a.i - b.i)
		.map((r) => r.anime);
}
