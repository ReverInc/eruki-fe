import { describe, expect, it } from 'vitest';
import { preferredServerIndex } from './server-choice';

const servers = [{ id: 'megaplay' }, { id: 'tryembed' }, { id: '4animo' }];

describe('preferredServerIndex', () => {
	it('picks the saved server where it is offered', () => {
		expect(preferredServerIndex(servers, 'tryembed')).toBe(1);
	});
	it('falls back to the first server when nothing is saved', () => {
		expect(preferredServerIndex(servers, '')).toBe(0);
	});
	it('falls back to the first server when the saved one is not offered', () => {
		expect(preferredServerIndex(servers, 'vidnest')).toBe(0);
		expect(preferredServerIndex([], 'tryembed')).toBe(0);
	});
});
