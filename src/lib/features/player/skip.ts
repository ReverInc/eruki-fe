export type SkipRange = [number, number] | null;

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
