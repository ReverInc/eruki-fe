import { describe, expect, it } from 'vitest';
import { skipTarget } from './skip';

describe('skipTarget', () => {
	it('returns intro end when time is inside the intro range', () => {
		expect(skipTarget(15, [10, 20], null)).toBe(20);
	});

	it('returns null when time is before the range start', () => {
		expect(skipTarget(5, [10, 20], null)).toBeNull();
	});

	it('includes the range start (inclusive lower bound)', () => {
		expect(skipTarget(10, [10, 20], null)).toBe(20);
	});

	it('excludes the last 0.35s before the range end', () => {
		// end - 0.2 is within 0.35s of the end -> should NOT trigger a skip
		expect(skipTarget(19.8, [10, 20], null)).toBeNull();
	});

	it('triggers right up to the 0.35s cutoff', () => {
		expect(skipTarget(19.6, [10, 20], null)).toBe(20);
	});

	it('returns null for both ranges null', () => {
		expect(skipTarget(15, null, null)).toBeNull();
	});

	it('checks outro when intro is null', () => {
		expect(skipTarget(105, null, [100, 120])).toBe(120);
	});

	it('checks intro before outro when both are present and time matches intro', () => {
		expect(skipTarget(15, [10, 20], [10, 20])).toBe(20);
	});

	it('falls through to outro when time is outside intro but inside outro', () => {
		expect(skipTarget(105, [10, 20], [100, 120])).toBe(120);
	});

	it('returns null when time is outside both ranges', () => {
		expect(skipTarget(50, [10, 20], [100, 120])).toBeNull();
	});
});
