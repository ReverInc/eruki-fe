import { slugify } from './slug';

export interface HistoryEntry {
	animeId: number;
	episodeNumber: number;
	progressSec: number;
	durationSec: number | null;
	completed: boolean;
	/**
	 * Device-local. The server's history row carries no category, so this is
	 * whatever this browser last watched and does not follow the user across
	 * devices.
	 */
	category: 'sub' | 'dub';
	/** Maps to the server's `updatedAt`; the local storage key predates that name. */
	watchedAt: string;
	/** `null` when the anime has never been opened on this device - the server's
	 * history route sends no title, so there is nothing honest to show. */
	title: string | null;
	coverImage: string | null;
}

/**
 * Shown for a row the server knows about but this device has never opened. The
 * history route sends no title, so naming it would be a fabrication.
 */
export const UNRESOLVED_TITLE = 'Watched on another device';

export function displayTitle(entry: { title: string | null }): string {
	return entry.title ?? UNRESOLVED_TITLE;
}

/**
 * A resolved entry keeps its slug; an unresolved one drops it rather than
 * slugifying a placeholder into the URL. The route's slug segment is optional.
 */
export function watchHref(entry: HistoryEntry): string {
	const slug = entry.title ? `/${slugify(entry.title)}` : '';
	return `/watch/${entry.animeId}${slug}?ep=${entry.episodeNumber}&cat=${entry.category}`;
}

export function mergeHistory(local: HistoryEntry[], remote: HistoryEntry[]): HistoryEntry[] {
	const byAnime = new Map<number, HistoryEntry>();

	for (const entry of local) {
		byAnime.set(entry.animeId, entry);
	}

	for (const entry of remote) {
		const existing = byAnime.get(entry.animeId);
		if (!existing || new Date(entry.watchedAt).getTime() >= new Date(existing.watchedAt).getTime()) {
			byAnime.set(entry.animeId, entry);
		}
	}

	return [...byAnime.values()].sort(
		(a, b) => new Date(b.watchedAt).getTime() - new Date(a.watchedAt).getTime()
	);
}

export function resumePoint(e: { progressSec: number; durationSec: number | null; completed: boolean }): number {
	if (e.completed) return 0;
	if (e.progressSec < 15) return 0;
	if (e.durationSec !== null) {
		const remaining = e.durationSec - e.progressSec;
		const nearEndThreshold = Math.max(e.durationSec * 0.05, 60);
		if (remaining <= nearEndThreshold) return 0;
	}
	return Math.max(0, e.progressSec - 3);
}

export function formatClock(sec: number): string {
	if (sec < 0) return '0:00';
	const total = Math.floor(sec);
	const hours = Math.floor(total / 3600);
	const minutes = Math.floor((total % 3600) / 60);
	const seconds = total % 60;

	if (hours > 0) {
		return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
	}
	return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function padClock(sec: number): string {
	const total = Math.floor(sec);
	const hours = Math.floor(total / 3600);
	const minutes = Math.floor((total % 3600) / 60);
	const seconds = total % 60;

	if (hours > 0) {
		return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
	}
	return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function progressFraction(progressSec: number, durationSec: number | null): string {
	if (durationSec === null) return padClock(progressSec);
	return `${padClock(progressSec)}/${padClock(durationSec)}`;
}
