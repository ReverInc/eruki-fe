import { DEFAULT_SORT, searchAnime } from '#lib/api/endpoints/anime.ts';
import { rankByMatch } from './rank.ts';
import type { Anime } from '#lib/api/schemas/anime.ts';

/**
 * Search state for the header's inline suggestions: the query, the latest
 * results and the browser's recent searches. Phones search on /search.
 */
export const RECENT_KEY = 'eruki:recent:v1';
export const RECENT_MAX = 6;
export const MIN_QUERY = 2;

export const search: {
	query: string;
	results: Anime[];
	recent: string[];
	loading: boolean;
	/** The last request failed, so an empty list means nothing about the catalogue. */
	failed: boolean;
} = $state({
	query: '',
	results: [],
	recent: [],
	loading: false,
	failed: false
});

let debounceTimer: ReturnType<typeof setTimeout> | undefined;
let searchToken = 0;
/** The term the current results answer, so a new query never shows another query's titles. */
let resultsFor = '';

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
		const res = await searchAnime({ fetch: window.fetch }, { q: term, page: 1, sort: DEFAULT_SORT });
		if (token !== searchToken) return;
		search.results = rankByMatch(res.items, term).slice(0, 6);
		resultsFor = term;
		search.failed = false;
	} catch {
		if (token !== searchToken) return;
		search.results = [];
		resultsFor = '';
		search.failed = true;
	} finally {
		if (token === searchToken) search.loading = false;
	}
}

/** Shows the query from the address without searching, and drops titles found for another one. */
export function syncQuery(q: string): void {
	if (search.query === q) return;
	search.query = q;
	if (debounceTimer) clearTimeout(debounceTimer);
	searchToken++;
	search.results = [];
	resultsFor = '';
	search.loading = false;
	search.failed = false;
}

/** Debounced; safe to call on every keystroke. */
export function queryChanged(): void {
	if (debounceTimer) clearTimeout(debounceTimer);
	const term = trimmedQuery();
	if (term.length < MIN_QUERY) {
		searchToken++;
		search.results = [];
		resultsFor = '';
		search.loading = false;
		search.failed = false;
		return;
	}
	// Pending from the first keystroke: the dropdown says "Searching…", not "No titles match".
	search.loading = true;
	search.failed = false;
	// Typing more keeps the last titles on screen; a different query drops them.
	if (!resultsFor || !term.toLowerCase().startsWith(resultsFor.toLowerCase())) {
		search.results = [];
		resultsFor = '';
	}
	debounceTimer = setTimeout(() => run(term), 250);
}
