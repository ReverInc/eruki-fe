import { sanitizeDuration, sanitizePosition, type HistoryEntry } from '#lib/domain/progress.ts';
import { upsertLocalHistory } from './local-history';

/** Drops a report whose position is implausible rather than storing it. */
export function recordProgress(entry: HistoryEntry): void {
	const durationSec = sanitizeDuration(entry.durationSec);
	const progressSec = sanitizePosition(entry.progressSec, durationSec);
	if (progressSec === null) return;
	upsertLocalHistory({ ...entry, progressSec, durationSec });
}
