import { z } from 'zod';
import { getTitleUpdates } from '#lib/api/endpoints/anime.ts';
import { TitleUpdateSchema, type TitleUpdate } from '#lib/api/schemas/anime.ts';

/**
 * The last answer about this browser's titles, kept so Continue watching can
 * draw its real cards at once and correct them when the new answer arrives.
 */
const STORAGE_KEY = 'eruki:updates:v1';
/** How many cards the rail last showed. app.html reads it to hold the rail's space before the app starts. */
const CARDS_KEY = 'eruki:continue:v1';

const StoredSchema = z.array(TitleUpdateSchema);

function byId(items: TitleUpdate[]): Map<number, TitleUpdate> {
	return new Map(items.map((u) => [u.id, u]));
}

export function readTitleUpdates(): Map<number, TitleUpdate> {
	try {
		const stored = StoredSchema.safeParse(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'));
		return byId(stored.success ? stored.data : []);
	} catch {
		return new Map();
	}
}

/** Asks the API again. A failure gives back the last answer, so a title never vanishes because a request did. */
export async function refreshTitleUpdates(ids: number[]): Promise<Map<number, TitleUpdate>> {
	if (ids.length === 0) return new Map();
	try {
		const { items } = await getTitleUpdates({ fetch: window.fetch }, ids);
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
		} catch {
			/* quota or blocked storage: asked again next time */
		}
		return byId(items);
	} catch {
		return readTitleUpdates();
	}
}

export function rememberCardCount(n: number): void {
	try {
		localStorage.setItem(CARDS_KEY, String(n));
	} catch {
		/* the page only loses the space held for the rail */
	}
}
