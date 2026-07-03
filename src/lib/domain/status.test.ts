import { describe, expect, it } from 'vitest';
import { humanizeFormat, statusKey, statusLabel } from './status';

describe('statusKey', () => {
	it.each([
		['RELEASING', 'airing'],
		['FINISHED', 'finished'],
		['NOT_YET_RELEASED', 'upcoming'],
		['CANCELLED', 'dropped'],
		['HIATUS', 'dropped'],
		['SOMETHING_NEW', 'finished']
	])('%s -> %s', (input, expected) => expect(statusKey(input)).toBe(expected));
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
		['TV_SHORT', 'TV Short'],
		['SPECIAL', 'Special'],
		['OVA', 'OVA'],
		['ONA', 'ONA'],
		['MUSIC', 'Music'],
		[null, ''],
		['WEIRD', '']
	])('%s -> %s', (input, expected) => expect(humanizeFormat(input as never)).toBe(expected));
});
