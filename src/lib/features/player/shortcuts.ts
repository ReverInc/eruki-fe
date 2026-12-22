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

/** Where a letter is someone typing or working a control, never a shortcut. */
const TYPING = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="dialog"], [role="menu"], [role="listbox"]';

/**
 * The shortcuts listen on the whole page, so they stand aside for text fields,
 * the server select, and any open dialog or menu (the Settings popover is one).
 */
export function isTypingTarget(target: EventTarget | null): boolean {
	const el = target as Element | null;
	return typeof el?.closest === 'function' && el.closest(TYPING) !== null;
}
