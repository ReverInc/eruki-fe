export type ToastType = 'info' | 'error' | 'success';

export interface ToastAction {
	label: string;
	run: () => void;
}

export interface Toast {
	id: number;
	message: string;
	type: ToastType;
	action?: ToastAction;
}

/** Why a toast's clock is stopped. A hidden tab stops every clock. */
export type ToastHold = 'pointer' | 'focus';

const DURATION_MS = 4000;
/** Long enough to read the message and reach the button. */
const ACTION_DURATION_MS = 6000;
/** Back from a pause, a toast never closes the instant the pointer or focus leaves it. */
const RESUME_MIN_MS = 1000;

interface Clock {
	remaining: number;
	startedAt: number;
	timer?: ReturnType<typeof setTimeout>;
	holds: Set<ToastHold>;
}

let nextId = 0;
let hidden = false;
const clocks = new Map<number, Clock>();

export const toasts: Toast[] = $state([]);

function start(id: number, clock: Clock): void {
	if (clock.timer || clock.holds.size > 0 || hidden) return;
	clock.startedAt = Date.now();
	clock.timer = setTimeout(() => dismissToast(id), clock.remaining);
}

function stop(clock: Clock): void {
	if (!clock.timer) return;
	clearTimeout(clock.timer);
	clock.timer = undefined;
	clock.remaining = Math.max(clock.remaining - (Date.now() - clock.startedAt), RESUME_MIN_MS);
}

export function addToast(message: string, type: ToastType = 'info', action?: ToastAction): number {
	const id = nextId++;
	toasts.push({ id, message, type, action });
	const clock: Clock = { remaining: action ? ACTION_DURATION_MS : DURATION_MS, startedAt: 0, holds: new Set() };
	clocks.set(id, clock);
	start(id, clock);
	return id;
}

export function dismissToast(id: number): void {
	clearTimeout(clocks.get(id)?.timer);
	clocks.delete(id);
	const index = toasts.findIndex((toast) => toast.id === id);
	if (index !== -1) {
		toasts.splice(index, 1);
	}
}

/** Stops a toast's clock while it is being read: under the pointer or holding focus. */
export function holdToast(id: number, reason: ToastHold): void {
	const clock = clocks.get(id);
	if (!clock) return;
	clock.holds.add(reason);
	stop(clock);
}

export function releaseToast(id: number, reason: ToastHold): void {
	const clock = clocks.get(id);
	if (!clock) return;
	clock.holds.delete(reason);
	start(id, clock);
}

/** A toast that closes in a background tab was never seen. */
export function setToastsHidden(value: boolean): void {
	hidden = value;
	for (const [id, clock] of clocks) {
		if (value) stop(clock);
		else start(id, clock);
	}
}
