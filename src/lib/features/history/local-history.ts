import type { HistoryEntry } from '#lib/domain/progress.ts';

const STORAGE_KEY = 'eruki:history:v1';
const MAX_ENTRIES = 100;

function hasLocalStorage(): boolean {
	return typeof localStorage !== 'undefined';
}

export function readLocalHistory(): HistoryEntry[] {
	if (!hasLocalStorage()) return [];
	const raw = localStorage.getItem(STORAGE_KEY);
	if (!raw) return [];
	try {
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}

function writeLocalHistory(entries: HistoryEntry[]): void {
	if (!hasLocalStorage()) return;
	localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export function upsertLocalHistory(entry: HistoryEntry): void {
	if (!hasLocalStorage()) return;
	const rest = readLocalHistory().filter((e) => e.animeId !== entry.animeId);
	const next = [entry, ...rest].slice(0, MAX_ENTRIES);
	writeLocalHistory(next);
}

export function removeLocalHistory(animeId: number): void {
	if (!hasLocalStorage()) return;
	writeLocalHistory(readLocalHistory().filter((e) => e.animeId !== animeId));
}

/**
 * Drops the browser's mirror only. The account's rows are untouched - there is
 * no bulk delete on `/api/user/history` - so the profile must say so rather
 * than implying this wipes everything.
 */
export function clearLocalHistory(): void {
	if (!hasLocalStorage()) return;
	writeLocalHistory([]);
}
