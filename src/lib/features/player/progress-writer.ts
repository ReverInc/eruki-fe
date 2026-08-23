import type { PlayerEvent } from './messages';

/**
 * A provider can post ten progress messages a second (tryembed, measured), so
 * writes are throttled to one per window with an unconditional flush when the
 * episode ends. `PUT /api/user/history` allows 120/min; this budgets 6.
 */
export const PROGRESS_INTERVAL_MS = 10_000;

export interface ProgressPayload {
	currentTime: number;
	duration: number | null;
	completed: boolean;
}

export interface ProgressWriterOptions {
	write: (payload: ProgressPayload) => void;
	/** Injected so the throttle is testable without timers. */
	now?: () => number;
}

export class ProgressWriter {
	private readonly write: (payload: ProgressPayload) => void;
	private readonly now: () => number;

	private lastWriteAt: number | null = null;
	/** Most recent position reported by the provider, written or not. */
	private last: { currentTime: number; duration: number | null } | null = null;
	/** Whether `last` still needs writing. */
	private dirty = false;

	constructor(options: ProgressWriterOptions) {
		this.write = options.write;
		this.now = options.now ?? (() => Date.now());
	}

	record(event: PlayerEvent): void {
		if (event.kind === 'error') return;

		if (event.kind === 'ended') {
			// The final position is the duration when the provider reports one,
			// otherwise the last position it told us about.
			const currentTime = event.duration ?? this.last?.currentTime ?? null;
			if (currentTime === null) return;
			this.emit({ currentTime, duration: event.duration ?? this.last?.duration ?? null }, true);
			return;
		}

		this.last = { currentTime: event.currentTime, duration: event.duration };
		this.dirty = true;
		const now = this.now();
		if (this.lastWriteAt !== null && now - this.lastWriteAt < PROGRESS_INTERVAL_MS) return;
		this.emit(this.last, false);
	}

	/** Write whatever has arrived since the last write, ignoring the throttle. */
	flush(): void {
		if (!this.dirty || !this.last) return;
		this.emit(this.last, false);
	}

	/** Drop state so a new episode never inherits the previous position. */
	reset(): void {
		this.last = null;
		this.dirty = false;
		this.lastWriteAt = null;
	}

	private emit(payload: { currentTime: number; duration: number | null }, completed: boolean): void {
		this.lastWriteAt = this.now();
		this.dirty = false;
		try {
			this.write({ ...payload, completed });
		} catch {
			// Progress is best-effort; a failed write must never break playback.
		}
	}
}
