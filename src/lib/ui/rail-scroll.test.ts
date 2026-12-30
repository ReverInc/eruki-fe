import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRailScroll } from './rail-scroll.svelte.ts';

function makeObserver() {
	const disconnect = vi.fn();
	const observe = vi.fn();
	return { observe, disconnect };
}

function makeElement(initial: { scrollLeft: number; clientWidth: number; scrollWidth: number }) {
	const listeners = new Map<string, () => void>();
	const scrollBy = vi.fn();
	const el = {
		...initial,
		scrollBy,
		addEventListener: vi.fn((type: string, fn: () => void) => {
			listeners.set(type, fn);
		}),
		removeEventListener: vi.fn((type: string, fn: () => void) => {
			if (listeners.get(type) === fn) listeners.delete(type);
		}),
		emitScroll: () => listeners.get('scroll')?.()
	};
	return el;
}

describe('createRailScroll', () => {
	let ro: ReturnType<typeof makeObserver>;
	let mo: ReturnType<typeof makeObserver>;
	let reduced = false;

	beforeEach(() => {
		reduced = false;
		ro = makeObserver();
		mo = makeObserver();
		vi.stubGlobal(
			'ResizeObserver',
			class {
				observe = ro.observe;
				disconnect = ro.disconnect;
			}
		);
		vi.stubGlobal(
			'MutationObserver',
			class {
				observe = mo.observe;
				disconnect = mo.disconnect;
			}
		);
		vi.stubGlobal('window', {
			matchMedia: vi.fn(() => ({ matches: reduced }))
		});
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('tracks start/end bounds and updates on scroll', () => {
		const rail = createRailScroll();
		const el = makeElement({ scrollLeft: 0, clientWidth: 400, scrollWidth: 1000 });
		const cleanup = rail.track(el as unknown as HTMLElement);

		expect(rail.atStart).toBe(true);
		expect(rail.atEnd).toBe(false);
		expect(ro.observe).toHaveBeenCalledWith(el);
		expect(mo.observe).toHaveBeenCalledWith(el, { childList: true });

		el.scrollLeft = 300;
		el.emitScroll();
		expect(rail.atStart).toBe(false);
		expect(rail.atEnd).toBe(false);

		el.scrollLeft = 598;
		el.emitScroll();
		expect(rail.atEnd).toBe(true);

		cleanup?.();
		expect(el.removeEventListener).toHaveBeenCalledOnce();
		expect(ro.disconnect).toHaveBeenCalledOnce();
		expect(mo.disconnect).toHaveBeenCalledOnce();
	});

	it('pages by 85% of clientWidth, respects reduced motion, and no-ops at bounds', () => {
		const rail = createRailScroll();
		const el = makeElement({ scrollLeft: 0, clientWidth: 1000, scrollWidth: 2500 });
		rail.track(el as unknown as HTMLElement);

		rail.page(-1);
		expect(el.scrollBy).not.toHaveBeenCalled();

		rail.page(1);
		expect(el.scrollBy).toHaveBeenLastCalledWith({ left: 850, behavior: 'smooth' });

		reduced = true;
		el.scrollLeft = 850;
		el.emitScroll();
		rail.page(-1);
		expect(el.scrollBy).toHaveBeenLastCalledWith({ left: -850, behavior: 'auto' });

		el.scrollLeft = 1500;
		el.emitScroll();
		el.scrollBy.mockClear();
		rail.page(1);
		expect(el.scrollBy).not.toHaveBeenCalled();
	});
});
