import { describe, expect, it } from 'vitest';
import { buttonVariants } from './components/ui/button/button.svelte';
import { cn } from './utils.ts';

describe('cn', () => {
	it('keeps a text colour next to a type scale role', () => {
		expect(cn('text-card text-on-accent')).toBe('text-card text-on-accent');
		expect(cn('text-label', 'text-ink-3')).toBe('text-label text-ink-3');
	});

	it('lets a later role replace an earlier one', () => {
		expect(cn('text-card', 'text-small')).toBe('text-small');
	});

	it('keeps the primary button text colour next to its size role', () => {
		const classes = buttonVariants({ variant: 'primary', size: 'default' }).split(' ');
		expect(classes).toContain('text-on-accent');
		expect(classes).toContain('text-card');
	});
});
