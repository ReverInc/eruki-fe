import { describe, expect, it } from 'vitest';
import { formatCount, metaDescription, stripHtml } from './text';

describe('stripHtml', () => {
	it('strips tags', () => expect(stripHtml('<b>Bold</b> move')).toBe('Bold move'));
	it('turns breaks into spaces', () => expect(stripHtml('one<br>two<br/>three')).toBe('one two three'));
	it('decodes common entities', () =>
		expect(stripHtml('Fate&amp;Zero &lt;3 &quot;quoted&quot; it&#039;s')).toBe('Fate&Zero <3 "quoted" it\'s'));
	it('collapses whitespace', () => expect(stripHtml('  a\n\n b  ')).toBe('a b'));
	it('handles null/undefined', () => {
		expect(stripHtml(null)).toBe('');
		expect(stripHtml(undefined)).toBe('');
	});
});

describe('metaDescription', () => {
	it('passes a short description through untouched', () => {
		expect(metaDescription('A short synopsis.')).toBe('A short synopsis.');
	});

	it('strips markup before measuring', () => {
		expect(metaDescription('<b>Bold</b> move')).toBe('Bold move');
	});

	it('cuts on a word boundary and marks the cut', () => {
		const out = metaDescription('alpha bravo charlie delta echo foxtrot', 20);
		expect(out).toBe('alpha bravo charlie…');
		expect(out.length).toBeLessThanOrEqual(20);
	});

	it('falls back to a hard cut when one word exceeds the budget', () => {
		expect(metaDescription('supercalifragilisticexpialidocious', 10)).toBe('supercali…');
	});

	it('is empty for missing text rather than the string "null"', () => {
		expect(metaDescription(null)).toBe('');
		expect(metaDescription(undefined)).toBe('');
	});
});

describe('formatCount', () => {
	it('groups thousands', () => {
		expect(formatCount(1150)).toBe('1,150');
		expect(formatCount(12480)).toBe('12,480');
	});
	it('leaves small numbers alone', () => {
		expect(formatCount(0)).toBe('0');
		expect(formatCount(999)).toBe('999');
	});
});
