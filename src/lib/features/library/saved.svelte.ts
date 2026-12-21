import { z } from 'zod';

/**
 * Titles saved for later, kept in this browser only (no accounts). One rune
 * store so the info page's Save button and the Library page agree, and a
 * `storage` listener so another tab's change shows up here too.
 */
const STORAGE_KEY = 'eruki:saved:v1';
const MAX_SAVED = 500;

const SavedSchema = z.object({
	animeId: z.number().int(),
	/** Romaji title, for the address slug. */
	romaji: z.string(),
	name: z.string(),
	coverImage: z.string().nullable(),
	coverColor: z.string().nullable(),
	savedAt: z.string()
});

export type SavedTitle = z.infer<typeof SavedSchema>;

export const saved: { items: SavedTitle[]; ready: boolean } = $state({ items: [], ready: false });

function storage(): Storage | null {
	try {
		return typeof localStorage === 'undefined' ? null : localStorage;
	} catch {
		return null;
	}
}

/** Invalid rows are dropped one by one, so one bad row does not cost the rest. */
export function readSaved(): SavedTitle[] {
	let parsed: unknown;
	try {
		const raw = storage()?.getItem(STORAGE_KEY);
		parsed = raw ? JSON.parse(raw) : [];
	} catch {
		return [];
	}
	if (!Array.isArray(parsed)) return [];
	return parsed.flatMap((row) => {
		const r = SavedSchema.safeParse(row);
		return r.success ? [r.data] : [];
	});
}

function write(items: SavedTitle[]): void {
	saved.items = items;
	try {
		storage()?.setItem(STORAGE_KEY, JSON.stringify(items));
	} catch {
		/* quota or blocked storage: kept for this visit only */
	}
}

let listening = false;

/** Call from onMount; safe to call more than once. */
export function loadSaved(): void {
	saved.items = readSaved();
	saved.ready = true;
	if (listening || typeof window === 'undefined') return;
	listening = true;
	window.addEventListener('storage', (e) => {
		if (e.key === STORAGE_KEY || e.key === null) saved.items = readSaved();
	});
}

export function isSaved(animeId: number): boolean {
	return saved.items.some((s) => s.animeId === animeId);
}

export function save(title: Omit<SavedTitle, 'savedAt'>): void {
	const rest = readSaved().filter((s) => s.animeId !== title.animeId);
	write([{ ...title, savedAt: new Date().toISOString() }, ...rest].slice(0, MAX_SAVED));
}

/** Returns what was removed and where, so an Undo can put it back. */
export function unsave(animeId: number): { title: SavedTitle; index: number } | undefined {
	const items = readSaved();
	const index = items.findIndex((s) => s.animeId === animeId);
	if (index === -1) return undefined;
	const [title] = items.splice(index, 1);
	write(items);
	return { title, index };
}

/** Puts a removed title back where it was, unless it was saved again in the meantime. */
export function restoreSaved(title: SavedTitle, index: number): void {
	const items = readSaved();
	if (items.some((s) => s.animeId === title.animeId)) return;
	items.splice(index, 0, title);
	write(items.slice(0, MAX_SAVED));
}

/**
 * Adds titles from an Export file that aren't saved here yet. A title already
 * saved keeps its own row. Returns the list from before, for an Undo, and how
 * many titles were added.
 */
export function importSaved(rows: unknown[]): { before: SavedTitle[]; changed: number } {
	const before = readSaved();
	const have = new Set(before.map((s) => s.animeId));
	const added: SavedTitle[] = [];
	for (const row of rows) {
		const r = SavedSchema.safeParse(row);
		if (!r.success || have.has(r.data.animeId)) continue;
		have.add(r.data.animeId);
		added.push(r.data);
	}
	if (added.length > 0) {
		const merged = [...before, ...added].sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt));
		write(merged.slice(0, MAX_SAVED));
	}
	return { before, changed: added.length };
}

/** Puts back a whole list, for an Undo after an import. */
export function replaceSaved(items: SavedTitle[]): void {
	write(items.slice(0, MAX_SAVED));
}

export function clearSaved(): void {
	write([]);
}
