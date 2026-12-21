export type PlayerShortcut = 'theater' | 'fullscreen' | 'next' | 'previous';

type Key = Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'repeat' | 'isComposing' | 'keyCode'> &
	Partial<Pick<KeyboardEvent, 'shiftKey'>>;

/**
 * T and F act on the player; Shift+N and Shift+P go to the next and previous
 * episode, as on YouTube. Chords stay the browser's (Ctrl+F is find,
 * Cmd+T a new tab), a held key toggles once, and a key that is part of an
 * IME composition (keyCode 229 in Safari) belongs to the composition.
 */
export function playerShortcut(e: Key): PlayerShortcut | null {
	if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing || e.keyCode === 229) return null;
	const key = e.key.toLowerCase();
	if (e.shiftKey && key === 'n') return 'next';
	if (e.shiftKey && key === 'p') return 'previous';
	if (key === 't') return 'theater';
	if (key === 'f') return 'fullscreen';
	return null;
}
