import { describe, expect, it } from 'vitest';
import { matchTier, rankByMatch } from './rank.ts';

const a = (id: number, english: string | null, romaji: string, popularity: number | null) => ({
	id,
	title: { english, romaji, native: null },
	popularity
});

describe('matchTier', () => {
	it('ranks exact, leading word, whole word, then word start', () => {
		expect(matchTier(a(1, 'ONE PIECE', 'ONE PIECE', 1), 'one piece')).toBe(0);
		expect(matchTier(a(1, 'One-Punch Man', 'One Punch Man', 1), 'one')).toBe(1);
		expect(matchTier(a(1, 'Please☆Twins!', 'Onegai☆Twins', 1), 'one')).toBe(3);
		expect(matchTier(a(1, 'Do You Love Your Mom', 'x', 1), 'one')).toBe(4);
		expect(matchTier(a(1, "Miss Nagatoro 2nd Attack", 'x', 1), 'attack')).toBe(2);
	});
	it('ignores case and accents', () => {
		expect(matchTier(a(1, null, 'Pokémon', 1), 'POKEMON')).toBe(0);
	});
});

describe('rankByMatch', () => {
	it('puts the famous whole-word match ahead of a rarer word-start match', () => {
		const items = [
			a(1, 'Attack No.1', 'Attack No.1', 9000),
			a(2, 'Attacker You!', 'Attacker You!', 3000),
			a(3, 'Attack on Titan', 'Shingeki no Kyojin', 900000)
		];
		expect(rankByMatch(items, 'attack').map((x) => x.id)).toEqual([3, 1, 2]);
	});
	it('keeps the API order when match and popularity tie', () => {
		const items = [a(1, 'One A', 'x', null), a(2, 'One B', 'x', null)];
		expect(rankByMatch(items, 'one').map((x) => x.id)).toEqual([1, 2]);
	});
});
