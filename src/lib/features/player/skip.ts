export type SkipRange = [number, number] | null;

/**
 * `skipTarget` is deliberately unwired this pass - autoskip needs a reliable
 * `currentTime` stream, which three of the five providers have never been
 * observed producing. Kept because it is provider-agnostic and correct.
 */

const END_BUFFER = 0.35;

function inRange(time: number, range: SkipRange): number | null {
	if (!range) return null;
	const [start, end] = range;
	if (time >= start && time < end - END_BUFFER) return end;
	return null;
}

export function skipTarget(time: number, intro: SkipRange, outro: SkipRange): number | null {
	return inRange(time, intro) ?? inRange(time, outro);
}

import type { SkipTimes } from '#lib/api/schemas/embeds.ts';
import { formatClock } from '#lib/domain/progress.ts';

export interface SkipLabel {
	label: string;
	range: string;
}

/**
 * Skip times are shown as static text, not as a seek button: nothing in the
 * embed protocol lets the parent tell a provider to jump to a timestamp, and
 * building a button against an unverified inbound command would be guesswork.
 *
 * An all-null body is a successful answer meaning "AniSkip has no timings",
 * so an empty list here is normal and must not read as an error.
 */
export function skipLabels(skip: SkipTimes | null): SkipLabel[] {
	if (!skip) return [];
	const rows: Array<[string, { startTime: number; endTime: number } | null]> = [
		['Intro', skip.op],
		['Outro', skip.ed],
		['Recap', skip.recap]
	];
	return rows
		.filter((row): row is [string, { startTime: number; endTime: number }] => row[1] !== null)
		.map(([label, interval]) => ({
			label,
			range: `${formatClock(interval.startTime)}\u2013${formatClock(interval.endTime)}`
		}));
}
