import { z } from 'zod';
import { isNearEnd, type HistoryEntry } from '#lib/domain/progress.ts';

const STORAGE_KEY = 'eruki:history:v1';
const MAX_ENTRIES = 100;

const EntrySchema = z.object({
	animeId: z.number().int(),
	episodeNumber: z.number(),
	progressSec: z.number().nonnegative(),
	durationSec: z.number().nonnegative().nullable(),
	completed: z.boolean(),
	category: z.enum(['sub', 'dub']),
	watchedAt: z.string(),
	title: z.string().nullable(),
	coverImage: z.string().nullable(),
	hidden: z.boolean().optional()
}) satisfies z.ZodType<HistoryEntry>;

// SSR has no localStorage, and blocked storage (private mode, disabled
// cookies) can throw on access as well as on every call.
function storage(): Storage | null {
	try {
		return typeof localStorage === 'undefined' ? null : localStorage;
	} catch {
		return null;
	}
}

/**
 * Invalid entries are dropped one by one, so one bad row does not cost the rest.
 * An episode left in its closing credits reads as finished, whether or not the
 * player said so.
 */
export function readLocalHistory(): HistoryEntry[] {
	let parsed: unknown;
	try {
		const raw = storage()?.getItem(STORAGE_KEY);
		if (!raw) return [];
		parsed = JSON.parse(raw);
	} catch {
		return [];
	}
	if (!Array.isArray(parsed)) return [];
	return parsed.flatMap((item) => {
		const result = EntrySchema.safeParse(item);
		return result.success ? [{ ...result.data, completed: result.data.completed || isNearEnd(result.data) }] : [];
	});
}

function writeLocalHistory(entries: HistoryEntry[]): void {
	try {
		storage()?.setItem(STORAGE_KEY, JSON.stringify(entries));
	} catch {
		/* quota or blocked storage: the write is lost, the page keeps working */
	}
}

export function upsertLocalHistory(entry: HistoryEntry): void {
	const rest = readLocalHistory().filter((e) => e.animeId !== entry.animeId);
	writeLocalHistory([entry, ...rest].slice(0, MAX_ENTRIES));
}

/**
 * Keeps a title in history but off Continue watching until it is watched again.
 * Deleting it instead would bring a second season straight back, offered as
 * what follows the first.
 */
export function hideFromContinue(animeId: number, hidden = true): void {
	writeLocalHistory(readLocalHistory().map((e) => (e.animeId === animeId ? { ...e, hidden } : e)));
}

/** Returns what was removed and where, so an Undo can put it back. */
export function removeLocalHistory(animeId: number): { entry: HistoryEntry; index: number } | undefined {
	const entries = readLocalHistory();
	const index = entries.findIndex((e) => e.animeId === animeId);
	if (index === -1) return undefined;
	const [entry] = entries.splice(index, 1);
	writeLocalHistory(entries);
	return { entry, index };
}

/** Puts a removed entry back where it was, unless the title was watched again in the meantime. */
export function restoreLocalHistory(entry: HistoryEntry, index: number): void {
	const entries = readLocalHistory();
	if (entries.some((e) => e.animeId === entry.animeId)) return;
	entries.splice(index, 0, entry);
	writeLocalHistory(entries.slice(0, MAX_ENTRIES));
}

/**
 * Folds rows from an Export file into this browser's history. Each title keeps
 * whichever copy was watched last, so an older file never rolls progress back.
 * Returns the history from before, for an Undo, and how many titles changed.
 */
export function importLocalHistory(rows: unknown[]): { before: HistoryEntry[]; changed: number } {
	const before = readLocalHistory();
	const byId = new Map(before.map((e) => [e.animeId, e]));
	let changed = 0;
	for (const row of rows) {
		const result = EntrySchema.safeParse(row);
		if (!result.success) continue;
		const mine = byId.get(result.data.animeId);
		if (mine && Date.parse(mine.watchedAt) >= Date.parse(result.data.watchedAt)) continue;
		byId.set(result.data.animeId, result.data);
		changed++;
	}
	if (changed > 0) {
		const merged = [...byId.values()].sort((a, b) => Date.parse(b.watchedAt) - Date.parse(a.watchedAt));
		writeLocalHistory(merged.slice(0, MAX_ENTRIES));
	}
	return { before, changed };
}

/** Puts back a whole history, for an Undo after an import. */
export function replaceLocalHistory(entries: HistoryEntry[]): void {
	writeLocalHistory(entries.slice(0, MAX_ENTRIES));
}

export function clearLocalHistory(): void {
	try {
		storage()?.removeItem(STORAGE_KEY);
	} catch {
		/* blocked storage holds nothing to clear */
	}
}
