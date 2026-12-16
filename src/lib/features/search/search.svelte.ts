import { searchAnime } from '#lib/api/endpoints/anime.ts';
import type { Anime } from '#lib/api/schemas/anime.ts';

/**
 * One search state, two presentations. The inline field in the top bar and the
 * full-screen sheet on mobile are separate components because they live in
 * different places in the DOM - the sheet cannot live inside the header, whose
 * `backdrop-filter` makes it a containing block and clips any `position: fixed`
 * descendant to the header's own 64px box.
 */
export const RECENT_KEY = 'eruki:recent:v1';
export const RECENT_MAX = 6;
export const MIN_QUERY = 2;

export const search: {
	query: string;
	results: Anime[];
	recent: string[];
	loading: boolean;
	activeIndex: number;
} = $state({
	query: '',
	results: [],
	recent: [],
	loading: false,
	activeIndex: -1
});

/** Whether the mobile sheet is mounted. The layout owns the element. */
export const searchSheet: { open: boolean } = $state({ open: false });

let debounceTimer: ReturnType<typeof setTimeout> | undefined;
let searchToken = 0;

export function trimmedQuery(): string {
	return search.query.trim();
}

export function loadRecent(): void {
	try {
		const raw = localStorage.getItem(RECENT_KEY);
		const parsed = raw ? JSON.parse(raw) : [];
		search.recent = Array.isArray(parsed) ? parsed.filter((t) => typeof t === 'string') : [];
	} catch {
		search.recent = [];
	}
}

export function rememberQuery(term: string): void {
	if (term.length < MIN_QUERY) return;
	search.recent = [term, ...search.recent.filter((t) => t !== term)].slice(0, RECENT_MAX);
	try {
		localStorage.setItem(RECENT_KEY, JSON.stringify(search.recent));
	} catch {
		/* private mode; the dropdown just will not remember */
	}
}

export function clearRecent(): void {
	search.recent = [];
	try {
		localStorage.removeItem(RECENT_KEY);
	} catch {
		/* non-fatal */
	}
}

async function run(term: string): Promise<void> {
	const token = ++searchToken;
	search.loading = true;
	try {
		const res = await searchAnime({ fetch: window.fetch }, { q: term, page: 1 });
		if (token !== searchToken) return;
		search.results = res.items.slice(0, 6);
	} catch {
		if (token !== searchToken) return;
		search.results = [];
	} finally {
		if (token === searchToken) search.loading = false;
	}
}

/** Debounced; safe to call on every keystroke. */
export function queryChanged(): void {
	search.activeIndex = -1;
	if (debounceTimer) clearTimeout(debounceTimer);
	const term = trimmedQuery();
	if (term.length < MIN_QUERY) {
		searchToken++;
		search.results = [];
		search.loading = false;
		return;
	}
	debounceTimer = setTimeout(() => run(term), 250);
}

export function resetQuery(): void {
	searchToken++;
	search.query = '';
	search.results = [];
	search.activeIndex = -1;
	search.loading = false;
}

export function moveActive(delta: number): void {
	if (search.results.length === 0) return;
	const next = search.activeIndex + delta;
	search.activeIndex = (next + search.results.length) % search.results.length;
}

export function openSearchSheet(): void {
	loadRecent();
	searchSheet.open = true;
}

export function closeSearchSheet(): void {
	searchSheet.open = false;
}
