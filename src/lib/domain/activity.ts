import type { HistoryEntry } from './progress';

export interface ActivitySummary {
	/** Distinct anime+episode pairs seen. */
	episodes: number;
	/** Distinct anime with at least one unfinished episode and no finished one after it. */
	inProgress: number;
	/** Distinct anime+episode pairs marked completed. */
	finished: number;
}

/**
 * Derived entirely from history rows the product already holds. Every figure is
 * a floor, never a total: the local mirror caps at 100 entries and the remote
 * list is the most recent 50, so anything older simply is not here. Callers
 * must label these as recent activity and never as a lifetime statistic -
 * "hours watched" in particular is unbuildable, because a stored position is a
 * resume point and not a play duration.
 */
export function summarizeActivity(entries: HistoryEntry[]): ActivitySummary {
	const seen = new Set<string>();
	const completed = new Set<string>();
	const openAnime = new Set<number>();

	for (const entry of entries) {
		const key = `${entry.animeId}:${entry.episodeNumber}`;
		seen.add(key);
		if (entry.completed) {
			completed.add(key);
		} else {
			openAnime.add(entry.animeId);
		}
	}

	return {
		episodes: seen.size,
		inProgress: openAnime.size,
		finished: completed.size
	};
}
