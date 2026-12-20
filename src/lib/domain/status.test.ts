import { describe, expect, it } from 'vitest';
import { humanizeFormat, humanizeRelation, isVideoFormat, statusKey, statusLabel } from './status';

describe('statusKey', () => {
	it.each([
		['RELEASING', 'airing'],
		['FINISHED', 'finished'],
		['NOT_YET_RELEASED', 'upcoming'],
		['CANCELLED', 'dropped'],
		['HIATUS', 'dropped'],
		['SOMETHING_NEW', 'finished']
	])('%s -> %s', (input, expected) => expect(statusKey(input)).toBe(expected));

	// `Anime.status` is nullable on the new contract.
	it('null -> finished', () => expect(statusKey(null)).toBe('finished'));
});

describe('statusLabel', () => {
	it.each([
		['RELEASING', 'Airing'],
		['FINISHED', 'Finished'],
		['NOT_YET_RELEASED', 'Upcoming'],
		['CANCELLED', 'Cancelled'],
		['HIATUS', 'On hiatus'],
		['??', 'Finished']
	])('%s -> %s', (input, expected) => expect(statusLabel(input)).toBe(expected));
});

describe('humanizeFormat', () => {
	it.each([
		['TV', 'TV'],
		['MOVIE', 'Movie'],
		['TV_SHORT', 'TV short'],
		['SPECIAL', 'Special'],
		['OVA', 'OVA'],
		['ONA', 'ONA'],
		['MUSIC', 'Music'],
		[null, ''],
		['WEIRD', '']
	])('%s -> %s', (input, expected) => expect(humanizeFormat(input as never)).toBe(expected));
});

describe('isVideoFormat', () => {
	it.each(['TV', 'TV_SHORT', 'MOVIE', 'SPECIAL', 'OVA', 'ONA', 'MUSIC'])('%s is playable', (f) =>
		expect(isVideoFormat(f)).toBe(true)
	);

	// These carry ids from a different id space; linking them to /watch would
	// open an unrelated anime.
	it.each(['MANGA', 'NOVEL', 'ONE_SHOT', 'LIGHT_NOVEL'])('%s is not playable', (f) =>
		expect(isVideoFormat(f)).toBe(false)
	);

	it('treats a null or unknown format as not playable', () => {
		expect(isVideoFormat(null)).toBe(false);
		expect(isVideoFormat(undefined)).toBe(false);
		expect(isVideoFormat('SOMETHING_NEW')).toBe(false);
	});
});

describe('humanizeRelation', () => {
	it('labels the common relation types', () => {
		expect(humanizeRelation('SEQUEL')).toBe('Sequel');
		expect(humanizeRelation('SIDE_STORY')).toBe('Side story');
	});

	it('returns an empty string for null or an unknown type', () => {
		expect(humanizeRelation(null)).toBe('');
		expect(humanizeRelation('WEIRD')).toBe('');
	});
});
