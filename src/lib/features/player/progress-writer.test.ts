import { describe, expect, it } from 'vitest';
import { ProgressWriter, PROGRESS_INTERVAL_MS, type ProgressPayload } from './progress-writer';

function makeWriter() {
	const writes: ProgressPayload[] = [];
	let now = 0;
	const writer = new ProgressWriter({
		write: (p: ProgressPayload) => writes.push(p),
		now: () => now
	});
	return { writer, writes, tick: (ms: number) => (now += ms) };
}

describe('ProgressWriter', () => {
	it('writes the first progress event immediately', () => {
		const { writer, writes } = makeWriter();
		writer.record({ kind: 'progress', currentTime: 10, duration: 1447 });
		expect(writes).toEqual([{ currentTime: 10, duration: 1447, completed: false }]);
	});

	// tryembed posts ~10 messages a second; one write per 10s window keeps that
	// inside the route's 120/min budget.
	it('throttles a burst to a single write', () => {
		const { writer, writes, tick } = makeWriter();
		// 150 messages at 100ms apart = 15s of playback.
		for (let i = 0; i < 150; i++) {
			tick(100);
			writer.record({ kind: 'progress', currentTime: i, duration: 1447 });
		}
		expect(writes).toHaveLength(2); // t=0.1s and t=10.1s
	});

	it('writes again once the interval has elapsed', () => {
		const { writer, writes, tick } = makeWriter();
		writer.record({ kind: 'progress', currentTime: 10, duration: null });
		tick(PROGRESS_INTERVAL_MS - 1);
		writer.record({ kind: 'progress', currentTime: 20, duration: null });
		expect(writes).toHaveLength(1);
		tick(1);
		writer.record({ kind: 'progress', currentTime: 30, duration: null });
		expect(writes).toHaveLength(2);
		expect(writes[1].currentTime).toBe(30);
	});

	it('flushes on ended regardless of the throttle, and marks it completed', () => {
		const { writer, writes } = makeWriter();
		writer.record({ kind: 'progress', currentTime: 1400, duration: 1447 });
		writer.record({ kind: 'ended', duration: 1447 });
		expect(writes).toHaveLength(2);
		expect(writes[1]).toEqual({ currentTime: 1447, duration: 1447, completed: true });
	});

	it('ends at the last known position when the ended event carries no duration', () => {
		const { writer, writes } = makeWriter();
		writer.record({ kind: 'progress', currentTime: 1400, duration: null });
		writer.record({ kind: 'ended', duration: null });
		expect(writes[1]).toEqual({ currentTime: 1400, duration: null, completed: true });
	});

	it('ignores an ended event when nothing has been seen and no duration is given', () => {
		const { writer, writes } = makeWriter();
		writer.record({ kind: 'ended', duration: null });
		expect(writes).toHaveLength(0);
	});

	it('ignores error events', () => {
		const { writer, writes } = makeWriter();
		writer.record({ kind: 'error' });
		expect(writes).toHaveLength(0);
	});

	it('flush writes the latest position outside the throttle window', () => {
		const { writer, writes, tick } = makeWriter();
		writer.record({ kind: 'progress', currentTime: 10, duration: 1447 });
		tick(500);
		writer.record({ kind: 'progress', currentTime: 20, duration: 1447 });
		expect(writes).toHaveLength(1);
		writer.flush();
		expect(writes).toHaveLength(2);
		expect(writes[1]).toEqual({ currentTime: 20, duration: 1447, completed: false });
	});

	it('flush is a no-op when nothing new has arrived since the last write', () => {
		const { writer, writes } = makeWriter();
		writer.record({ kind: 'progress', currentTime: 10, duration: null });
		writer.flush();
		expect(writes).toHaveLength(1);
	});

	it('flush is a no-op when no progress was ever seen', () => {
		const { writer, writes } = makeWriter();
		writer.flush();
		expect(writes).toHaveLength(0);
	});

	it('reset drops pending state so a new episode does not inherit a position', () => {
		const { writer, writes, tick } = makeWriter();
		writer.record({ kind: 'progress', currentTime: 900, duration: 1447 });
		tick(500);
		writer.record({ kind: 'progress', currentTime: 910, duration: 1447 });
		writer.reset();
		writer.flush();
		expect(writes).toHaveLength(1);
	});

	it('writes immediately again after a reset', () => {
		const { writer, writes, tick } = makeWriter();
		writer.record({ kind: 'progress', currentTime: 900, duration: 1447 });
		tick(100);
		writer.reset();
		writer.record({ kind: 'progress', currentTime: 5, duration: 1447 });
		expect(writes).toHaveLength(2);
		expect(writes[1].currentTime).toBe(5);
	});

	it('never lets a write throw out of record', () => {
		const writer = new ProgressWriter({
			write: () => {
				throw new Error('network down');
			},
			now: () => 0
		});
		expect(() => writer.record({ kind: 'progress', currentTime: 1, duration: null })).not.toThrow();
	});
});
