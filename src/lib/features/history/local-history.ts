import { z } from 'zod';
import type { HistoryEntry } from '#lib/domain/progress.ts';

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
	coverImage: z.string().nullable()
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

/** Invalid entries are dropped one by one, so one bad row does not cost the rest. */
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
		return result.success ? [result.data] : [];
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

export function removeLocalHistory(animeId: number): void {
	writeLocalHistory(readLocalHistory().filter((e) => e.animeId !== animeId));
}

export function clearLocalHistory(): void {
	try {
		storage()?.removeItem(STORAGE_KEY);
	} catch {
		/* blocked storage holds nothing to clear */
	}
}
