import { describe, expect, it } from 'vitest';
import { cn } from './utils.ts';

describe('cn', () => {
	it('keeps a text colour next to a type scale role', () => {
		expect(cn('text-card text-on-accent')).toBe('text-card text-on-accent');
		expect(cn('text-label', 'text-ink-3')).toBe('text-label text-ink-3');
	});

	it('lets a later role replace an earlier one', () => {
		expect(cn('text-card', 'text-small')).toBe('text-small');
	});
});
