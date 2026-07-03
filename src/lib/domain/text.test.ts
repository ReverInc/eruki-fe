import { describe, expect, it } from 'vitest';
import { stripHtml } from './text';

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
