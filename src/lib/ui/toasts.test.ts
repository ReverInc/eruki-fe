import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { addToast, dismissToast, holdToast, releaseToast, setToastsHidden, toasts } from './toasts.svelte.ts';

const open = (id: number) => toasts.some((t) => t.id === id);

beforeEach(() => {
	vi.useFakeTimers();
	setToastsHidden(false);
	for (const t of [...toasts]) dismissToast(t.id);
});

afterEach(() => {
	vi.useRealTimers();
});

describe('toasts', () => {
	it('closes a plain toast after 4 s', () => {
		const id = addToast('Saved', 'success');
		vi.advanceTimersByTime(3999);
		expect(open(id)).toBe(true);
		vi.advanceTimersByTime(1);
		expect(open(id)).toBe(false);
	});

	it('keeps a toast with an action for at least 6 s', () => {
		const id = addToast('Frieren removed from History', 'info', { label: 'Undo', run: () => {} });
		vi.advanceTimersByTime(5999);
		expect(open(id)).toBe(true);
		vi.advanceTimersByTime(1);
		expect(open(id)).toBe(false);
	});

	it('stores the action so the toast can run it', () => {
		const run = vi.fn();
		const id = addToast('Removed', 'info', { label: 'Undo', run });
		const toast = toasts.find((t) => t.id === id);
		expect(toast?.action?.label).toBe('Undo');
		toast?.action?.run();
		expect(run).toHaveBeenCalledOnce();
	});

	it('pauses while held and resumes with the time that was left', () => {
		const id = addToast('Saved');
		vi.advanceTimersByTime(1000);
		holdToast(id, 'pointer');
		vi.advanceTimersByTime(60_000);
		expect(open(id)).toBe(true);
		releaseToast(id, 'pointer');
		vi.advanceTimersByTime(2999);
		expect(open(id)).toBe(true);
		vi.advanceTimersByTime(1);
		expect(open(id)).toBe(false);
	});

	it('stays paused until every hold is released', () => {
		const id = addToast('Saved');
		holdToast(id, 'pointer');
		holdToast(id, 'focus');
		releaseToast(id, 'pointer');
		vi.advanceTimersByTime(60_000);
		expect(open(id)).toBe(true);
		releaseToast(id, 'focus');
		vi.advanceTimersByTime(4000);
		expect(open(id)).toBe(false);
	});

	it('leaves at least 1 s after a pause', () => {
		const id = addToast('Saved');
		vi.advanceTimersByTime(3900);
		holdToast(id, 'focus');
		releaseToast(id, 'focus');
		vi.advanceTimersByTime(999);
		expect(open(id)).toBe(true);
		vi.advanceTimersByTime(1);
		expect(open(id)).toBe(false);
	});

	it('pauses every toast while the tab is hidden', () => {
		const a = addToast('One');
		setToastsHidden(true);
		const b = addToast('Two');
		vi.advanceTimersByTime(60_000);
		expect(open(a) && open(b)).toBe(true);
		setToastsHidden(false);
		vi.advanceTimersByTime(4000);
		expect(open(a) || open(b)).toBe(false);
	});

	it('does not resume a held toast when the tab comes back', () => {
		const id = addToast('Saved');
		holdToast(id, 'pointer');
		setToastsHidden(true);
		setToastsHidden(false);
		vi.advanceTimersByTime(60_000);
		expect(open(id)).toBe(true);
	});

	it('dismisses by hand and ignores later holds', () => {
		const id = addToast('Saved');
		dismissToast(id);
		expect(open(id)).toBe(false);
		expect(() => {
			holdToast(id, 'pointer');
			releaseToast(id, 'pointer');
		}).not.toThrow();
	});
});
