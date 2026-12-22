import { describe, expect, it } from 'vitest';
import { isActive } from './nav.ts';

describe('isActive', () => {
	it('matches home exactly', () => {
		expect(isActive('/', '/')).toBe(true);
		expect(isActive('/schedule', '/')).toBe(false);
	});

	it('matches a section and its subpaths, not lookalikes', () => {
		expect(isActive('/library', '/library')).toBe(true);
		expect(isActive('/library/saved', '/library')).toBe(true);
		expect(isActive('/libraryx', '/library')).toBe(false);
	});
});
