import { describe, expect, it } from 'vitest';
import { playerShortcut } from './shortcuts';

const press = (key: string, extra: Partial<KeyboardEvent> = {}) => ({
	key,
	ctrlKey: false,
	metaKey: false,
	altKey: false,
	repeat: false,
	isComposing: false,
	keyCode: key.toUpperCase().charCodeAt(0),
	...extra
});

describe('playerShortcut', () => {
	it('maps T and F in either case', () => {
		expect(playerShortcut(press('t'))).toBe('theater');
		expect(playerShortcut(press('T'))).toBe('theater');
		expect(playerShortcut(press('f'))).toBe('fullscreen');
		expect(playerShortcut(press('F'))).toBe('fullscreen');
	});

	it('maps Shift+N and Shift+P to the next and previous episode', () => {
		expect(playerShortcut(press('N', { shiftKey: true }))).toBe('next');
		expect(playerShortcut(press('P', { shiftKey: true }))).toBe('previous');
		expect(playerShortcut(press('n'))).toBeNull();
		expect(playerShortcut(press('N', { shiftKey: true, repeat: true }))).toBeNull();
	});

	it('ignores other keys', () => {
		expect(playerShortcut(press('g'))).toBeNull();
		expect(playerShortcut(press('Escape'))).toBeNull();
	});

	it('leaves Ctrl, Cmd and Alt chords to the browser', () => {
		expect(playerShortcut(press('f', { ctrlKey: true }))).toBeNull();
		expect(playerShortcut(press('t', { metaKey: true }))).toBeNull();
		expect(playerShortcut(press('f', { altKey: true }))).toBeNull();
	});

	it('toggles once while a key is held', () => {
		expect(playerShortcut(press('t', { repeat: true }))).toBeNull();
	});

	it('ignores keys during IME composition', () => {
		expect(playerShortcut(press('t', { isComposing: true }))).toBeNull();
		expect(playerShortcut(press('t', { keyCode: 229 }))).toBeNull();
	});
});
