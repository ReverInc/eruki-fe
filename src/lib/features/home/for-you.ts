import { z } from 'zod';
import { getSuggestions } from '#lib/api/endpoints/anime.ts';
import { SuggestionSchema, type Suggestion } from '#lib/api/schemas/anime.ts';
import type { HistoryEntry } from '#lib/domain/progress.ts';
import type { SavedTitle } from '#lib/features/library/saved.svelte.ts';

const STORAGE_KEY = 'eruki:for-you:v1';
const MAX_IDS = 100;
const SHOWN = 18;
/** Fewer than this reads as a leftover, not a row. */
const MIN_ROW = 4;
const FRESH_MS = 6 * 3600_000;

const StoredSchema = z.object({ ids: z.array(z.number()), at: z.number(), items: z.array(SuggestionSchema) });

/** Every title this browser watched or saved, the latest first. */
export function libraryIds(history: HistoryEntry[], saved: SavedTitle[]): number[] {
	const touched = [
		...history.map((e) => ({ id: e.animeId, at: e.watchedAt })),
		...saved.map((s) => ({ id: s.animeId, at: s.savedAt }))
	].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
	return [...new Set(touched.map((t) => t.id))].slice(0, MAX_IDS);
}

function readStored(): z.infer<typeof StoredSchema> | null {
	try {
		return StoredSchema.safeParse(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')).data ?? null;
	} catch {
		return null;
	}
}

async function fetchAndStore(ids: number[]): Promise<Suggestion[]> {
	const { items } = await getSuggestions({ fetch: window.fetch }, ids, SHOWN);
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify({ ids, at: Date.now(), items }));
	} catch {
		/* quota or blocked storage: asked again next time */
	}
	return items;
}

/**
 * The last answer is shown as it was and a newer one is kept for the next
 * visit, so the row never changes under someone reading it.
 */
export async function loadForYou(ids: number[]): Promise<Suggestion[]> {
	if (ids.length === 0) return [];
	const stored = readStored();
	const own = new Set(ids);
	const known = stored?.items.filter((s) => own.has(s.because.id) && !own.has(s.anime.id)) ?? [];
	const fresh = stored !== null && Date.now() - stored.at < FRESH_MS && stored.ids.join() === ids.join();
	const enough = (items: Suggestion[]) => (items.length >= MIN_ROW ? items : []);
	if (fresh) return enough(known);
	const asked = fetchAndStore(ids).catch(() => []);
	return known.length >= MIN_ROW ? known : enough(await asked);
}
