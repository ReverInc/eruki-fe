import type { TitleUpdate } from '#lib/api/schemas/anime.ts';
import { mainTitle } from './title.ts';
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
	/** Taken off Continue watching. Watching the title again brings it back. */
	hidden?: boolean;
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

/**
 * True in the last stretch of an episode: the closing credits and the preview
 * after them. Most people leave there, and only some players report an end.
 */
export function isNearEnd(e: { progressSec: number; durationSec: number | null }): boolean {
	if (e.durationSec === null) return false;
	const stretch = Math.max(e.durationSec * 0.05, Math.min(120, e.durationSec * 0.1));
	return e.durationSec - e.progressSec <= stretch;
}

export function resumePoint(e: { progressSec: number; durationSec: number | null; completed: boolean }): number {
	if (e.completed || isNearEnd(e)) return 0;
	if (e.progressSec < 15) return 0;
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

type Airing = { anime: { id: number }; episode: number; airingAt: number };

/** A Continue watching card: an unfinished episode, or what comes after a finished one. */
export type ContinueEntry = HistoryEntry & {
	/** The history entry the card stands for. The card's own `animeId` differs when it offers the next season. */
	historyId: number;
	/** What the card offers, in words, when it isn't an unfinished episode. */
	cue: string | null;
	/** Wide art and colour, when the catalogue has told us. History stores only the cover. */
	bannerImage: string | null;
	coverColor: string | null;
};

/**
 * The titles to pick up again, newest activity first: unfinished episodes, the
 * next episode of a finished one, and the next season after a last episode.
 *
 * `updates` says what is out for each title. A title without one falls back to
 * `aired`, the recent airings a page already holds, which only knows about
 * titles that aired in the last few days.
 */
export function continueEntries(
	history: HistoryEntry[],
	updates: Map<number, TitleUpdate>,
	aired: Airing[],
	nowSec: number
): ContinueEntry[] {
	// Titles with a card or history of their own; a sequel is offered once, and only when it's not among them.
	const started = new Set(history.map((e) => e.animeId));
	const ranked = history.flatMap((e): { card: ContinueEntry; at: number }[] => {
		if (e.hidden) return [];
		const update = updates.get(e.animeId);
		const at = Date.parse(e.watchedAt) / 1000;
		const card: ContinueEntry = {
			...e,
			historyId: e.animeId,
			cue: null,
			bannerImage: update?.bannerImage ?? null,
			coverColor: update?.coverColor ?? null
		};
		if (!e.completed) return [{ card, at }];

		const newest = update ? { episode: update.aired, airingAt: update.airedAt } : newestIn(aired, e.animeId, nowSec);
		const fresh = { progressSec: 0, durationSec: null, completed: false };
		if (newest && newest.episode > e.episodeNumber) {
			const waiting = newest.episode - e.episodeNumber;
			// News is for a viewer who had seen all there was: a long show left at episode 3 airs every week too.
			const isNews = waiting <= 2 && newest.airingAt !== null && newest.airingAt > at;
			const cue = !isNews ? 'Next episode' : waiting === 1 ? 'New episode' : '2 new episodes';
			return [
				{
					card: { ...card, ...fresh, episodeNumber: e.episodeNumber + 1, cue },
					at: isNews ? newest.airingAt! : at
				}
			];
		}

		const sequel = update?.sequel;
		if (!sequel || sequel.aired === 0 || started.has(sequel.id)) return [];
		started.add(sequel.id);
		return [
			{
				card: {
					...card,
					...fresh,
					animeId: sequel.id,
					episodeNumber: 1,
					title: mainTitle(sequel.title),
					coverImage: sequel.coverImage,
					bannerImage: sequel.bannerImage,
					coverColor: sequel.coverColor,
					cue: 'Next season'
				},
				at
			}
		];
	});
	return ranked.sort((a, b) => b.at - a.at).map((r) => r.card);
}

function newestIn(aired: Airing[], animeId: number, nowSec: number): Airing | null {
	const out = aired.filter((a) => a.anime.id === animeId && a.airingAt <= nowSec);
	return out.length > 0 ? out.reduce((a, b) => (b.episode > a.episode ? b : a)) : null;
}
