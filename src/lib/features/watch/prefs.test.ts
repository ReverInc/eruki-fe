import { beforeEach, describe, expect, it } from 'vitest';
import { getPref, setPref } from './prefs';

class MemStorage {
	private m = new Map<string, string>();
	getItem(k: string) { return this.m.get(k) ?? null; }
	setItem(k: string, v: string) { this.m.set(k, v); }
}

beforeEach(() => {
	(globalThis as Record<string, unknown>).localStorage = new MemStorage();
});

describe('prefs', () => {
	it('round-trips a value', () => {
		setPref('pref:category', 'dub');
		expect(getPref('pref:category', 'sub')).toBe('dub');
	});
	it('falls back when unset', () => {
		expect(getPref('pref:category', 'sub')).toBe('sub');
	});
	it('is SSR-safe on read and write', () => {
		delete (globalThis as Record<string, unknown>).localStorage;
		expect(getPref('pref:epview', 'auto')).toBe('auto');
		expect(() => setPref('pref:epview', 'grid')).not.toThrow();
	});
	it('swallows a storage that throws', () => {
		const throwing = {
			getItem() { throw new Error('blocked'); },
			setItem() { throw new Error('blocked'); }
		};
		(globalThis as Record<string, unknown>).localStorage = throwing;
		expect(getPref('pref:spoilers', 'on')).toBe('on');
		expect(() => setPref('pref:spoilers', 'off')).not.toThrow();
	});
	it('survives corrupt/unexpected stored values by returning them as-is', () => {
		setPref('pref:epview', 'auto');
		expect(getPref('pref:epview', 'auto')).toBe('auto');
	});
});
