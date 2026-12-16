import { getTrending } from '#lib/api/endpoints/anime.ts';
import { slugify } from '#lib/domain/slug.ts';

/**
 * Shared by the top bar (desktop) and the drawer (mobile), so the two entry
 * points cannot drift. `/api/anime/trending` is the only list route that needs
 * no parameters, and five pages is a wide enough pool to not repeat itself
 * without paging into the long tail where covers get sparse.
 */
const POOL_PAGES = 5;
const PER_PAGE = 20;

export async function randomWatchHref(fetchFn: typeof globalThis.fetch): Promise<string | null> {
	const page = 1 + Math.floor(Math.random() * POOL_PAGES);
	const res = await getTrending({ fetch: fetchFn }, { page, perPage: PER_PAGE });
	if (res.items.length === 0) return null;
	const pick = res.items[Math.floor(Math.random() * res.items.length)];
	return `/watch/${pick.id}/${slugify(pick.title.romaji)}`;
}
