import { slugify } from './slug';

export interface HistoryEntry {
	animeId: number;
	episodeNumber: number;
	progressSec: number;
	durationSec: number | null;
	completed: boolean;
	category: 'sub' | 'dub';
	watchedAt: string;
	/** `null` when the player had no title to record; never a fabricated name. */
	title: string | null;
	coverImage: string | null;
}

/** Shown for an entry stored without a title, rather than inventing one. */
const UNRESOLVED_TITLE = 'Untitled';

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

/** A position past a day is a broken report, not a real episode. */
export const MAX_POSITION_SECONDS = 86400;

/**
 * Progress arrives from a third-party iframe and cannot be trusted: a
 * `currentTime` can be NaN, negative or past the duration. Clamping keeps the
 * stored value honest, and `null` tells the caller to drop the write.
 */
export function sanitizePosition(
	positionSeconds: number,
	durationSeconds?: number | null
): number | null {
	if (!Number.isFinite(positionSeconds) || positionSeconds < 0) return null;
	const floored = Math.floor(positionSeconds);
	const clamped =
		durationSeconds != null && durationSeconds > 0
			? Math.min(floored, Math.floor(durationSeconds))
			: floored;
	return clamped > MAX_POSITION_SECONDS ? null : clamped;
}

/**
 * Providers report `duration: 0` before metadata loads (observed live from
 * tryembed), so zero, negative and non-finite durations become "unknown".
 */
export function sanitizeDuration(durationSeconds?: number | null): number | null {
	if (durationSeconds == null || !Number.isFinite(durationSeconds)) return null;
	const floored = Math.floor(durationSeconds);
	return floored > 0 ? floored : null;
}

/** "6 min left", or null when the length is unknown or nothing meaningful is left. */
export function timeLeft(e: { progressSec: number; durationSec: number | null }): string | null {
	if (e.durationSec === null || e.durationSec <= 0) return null;
	const minutes = Math.ceil((e.durationSec - e.progressSec) / 60);
	if (minutes <= 0) return null;
	return `${minutes} min left`;
}

/** Share of the episode watched, 0 to 1. */
export function watchedShare(e: { progressSec: number; durationSec: number | null }): number {
	if (e.durationSec === null || e.durationSec <= 0) return 0;
	return Math.min(1, Math.max(0, e.progressSec / e.durationSec));
}

/** The episode the viewer watches next: the one they're part way through, else the one after their last. */
export function nextUp(entry: { episodeNumber: number; completed: boolean } | null): number | null {
	if (!entry) return null;
	return entry.completed ? entry.episodeNumber + 1 : entry.episodeNumber;
}

/** A Continue watching card: an unfinished episode, or the next one of a finished episode once it has aired. */
export type ContinueEntry = HistoryEntry & { newEpisode: boolean };

/**
 * Unfinished episodes, plus the episode after each finished one that the
 * airings show is out, newest activity first. A finished weekly show would
 * otherwise drop off home the moment its episode ends, and never come back
 * when the next one airs.
 */
export function continueEntries(
	history: HistoryEntry[],
	aired: { anime: { id: number }; episode: number; airingAt: number }[],
	nowSec: number
): ContinueEntry[] {
	const byAnime = new Map<number, { episode: number; airingAt: number }[]>();
	for (const a of aired) {
		if (a.airingAt > nowSec) continue;
		const list = byAnime.get(a.anime.id) ?? [];
		list.push(a);
		byAnime.set(a.anime.id, list);
	}
	const ranked = history.flatMap((e) => {
		const watched = Date.parse(e.watchedAt) / 1000;
		if (!e.completed) return [{ entry: { ...e, newEpisode: false }, at: watched }];
		const later = (byAnime.get(e.animeId) ?? []).filter((a) => a.episode > e.episodeNumber);
		if (later.length === 0) return [];
		// Episodes air in order, so the one after the last watched is out whenever a later one is.
		const next = later.reduce((a, b) => (b.episode < a.episode ? b : a));
		const entry: ContinueEntry = {
			...e,
			episodeNumber: e.episodeNumber + 1,
			progressSec: 0,
			durationSec: null,
			completed: false,
			newEpisode: true
		};
		return [{ entry, at: Math.max(watched, next.airingAt) }];
	});
	return ranked.sort((a, b) => b.at - a.at).map((r) => r.entry);
}
