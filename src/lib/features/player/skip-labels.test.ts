import { describe, expect, it } from 'vitest';
import { skipLabels } from './skip';
import type { SkipTimes } from '#lib/api/schemas/embeds.ts';

const full: SkipTimes = {
	op: { startTime: 64.286, endTime: 152.812 },
	ed: { startTime: 1354.451, endTime: 1446.454 },
	recap: null,
	episodeLength: 1447.044
};

describe('skipLabels', () => {
	it('formats the intervals it has', () => {
		expect(skipLabels(full)).toEqual([
			{ label: 'Intro', range: '1:04–2:32' },
			{ label: 'Outro', range: '22:34–24:06' }
		]);
	});

	// An all-null body is a normal successful answer, not an error state.
	it('returns nothing when AniSkip has no timings', () => {
		expect(skipLabels({ op: null, ed: null, recap: null, episodeLength: null })).toEqual([]);
	});

	it('returns nothing when the call was never made', () => {
		expect(skipLabels(null)).toEqual([]);
	});

	it('includes a recap interval when present', () => {
		const withRecap = { ...full, recap: { startTime: 0, endTime: 30 } };
		expect(skipLabels(withRecap).map((r) => r.label)).toEqual(['Intro', 'Outro', 'Recap']);
	});
});
