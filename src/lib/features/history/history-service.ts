import { getHistory, postHistory } from '$lib/api/endpoints/user';
import type { HistoryItem } from '$lib/api/schemas/user';
import { mergeHistory, type HistoryEntry } from '$lib/domain/progress';
import { session } from '$lib/features/auth/session.svelte';
import { readLocalHistory, upsertLocalHistory } from './local-history';

export function mapApiHistory(items: HistoryItem[]): HistoryEntry[] {
	return items.map((item) => ({
		animeId: item.animeId,
		episodeNumber: item.episodeNumber,
		progressSec: item.progressSec,
		durationSec: item.durationSec,
		completed: item.completed,
		category: item.category === 'dub' ? 'dub' : 'sub',
		watchedAt: item.watchedAt ?? new Date(0).toISOString(),
		title: item.anime?.title.romaji ?? 'Unknown',
		coverImage: item.anime?.coverImage ?? null
	}));
}

export function recordProgress(entry: HistoryEntry): void {
	upsertLocalHistory(entry);
	if (!session.user) return;
	postHistory(
		{ fetch: window.fetch },
		{
			animeId: entry.animeId,
			episodeNumber: entry.episodeNumber,
			progressSec: entry.progressSec,
			durationSec: entry.durationSec ?? undefined,
			completed: entry.completed,
			category: entry.category
		}
	).catch(() => {});
}

export async function loadMergedHistory(): Promise<HistoryEntry[]> {
	const local = readLocalHistory();
	if (!session.user) return local;
	try {
		const remote = await getHistory({ fetch: window.fetch }, 1);
		return mergeHistory(local, mapApiHistory(remote.items));
	} catch {
		return local;
	}
}
