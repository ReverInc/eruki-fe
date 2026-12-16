import { getContinue, getHistory, putHistory } from '#lib/api/endpoints/user.ts';
import type { ContinueItem, HistoryItem } from '#lib/api/schemas/user.ts';
import { mergeHistory, type HistoryEntry } from '#lib/domain/progress.ts';
import { session } from '#lib/features/auth/session.svelte.ts';
import { readLocalHistory, upsertLocalHistory } from './local-history';

/**
 * `GET /api/user/history` is deliberately not hydrated - it carries no `anime`
 * field at all, so the server can tell us an anime was watched but never what
 * it was called. The local mirror is therefore the source of truth for display,
 * and a row for an anime never opened on this device resolves to
 * `title: null` rather than a fabricated "Unknown".
 *
 * `category` (sub/dub) no longer round-trips either; it survives only in the
 * local entry, so a remote-only row falls back to `sub`.
 */
export function toHistoryEntry(item: HistoryItem, local: HistoryEntry | undefined): HistoryEntry {
	return {
		animeId: item.animeId,
		episodeNumber: item.episode,
		progressSec: item.positionSeconds,
		durationSec: item.durationSeconds,
		completed: item.completed,
		category: local?.category ?? 'sub',
		watchedAt: item.updatedAt,
		title: local?.title ?? null,
		coverImage: local?.coverImage ?? null
	};
}

export function mapApiHistory(items: HistoryItem[], local: HistoryEntry[] = []): HistoryEntry[] {
	const byAnimeId = new Map(local.map((entry) => [entry.animeId, entry]));
	return items.map((item) => toHistoryEntry(item, byAnimeId.get(item.animeId)));
}

export function recordProgress(entry: HistoryEntry, providerId?: string | null): void {
	upsertLocalHistory(entry);
	if (!session.user) return;
	putHistory(
		{ fetch: window.fetch },
		{
			animeId: entry.animeId,
			episode: entry.episodeNumber,
			positionSeconds: entry.progressSec,
			durationSeconds: entry.durationSec,
			completed: entry.completed,
			providerId: providerId ?? null
		}
	).catch(() => {});
}

export async function loadMergedHistory(): Promise<HistoryEntry[]> {
	const local = readLocalHistory();
	if (!session.user) return local;
	try {
		const remote = await getHistory({ fetch: window.fetch });
		return mergeHistory(local, mapApiHistory(remote.items, local));
	} catch {
		return local;
	}
}

/**
 * Unlike `/api/user/history`, the continue-watching route hydrates each row, so
 * a title is available without consulting the local mirror. `anime` is still
 * `null` for an id AniList could not resolve, which is a normal row.
 */
export function continueToEntry(item: ContinueItem): HistoryEntry {
	return {
		animeId: item.animeId,
		episodeNumber: item.episode,
		progressSec: item.positionSeconds,
		durationSec: item.durationSeconds,
		completed: item.completed,
		category: 'sub',
		watchedAt: item.updatedAt,
		title: item.anime?.title.romaji ?? null,
		coverImage: item.anime?.coverImage ?? null
	};
}

export async function loadContinueWatching(): Promise<HistoryEntry[]> {
	const res = await getContinue({ fetch: window.fetch });
	return res.items.map(continueToEntry);
}
