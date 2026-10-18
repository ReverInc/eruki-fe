import type { EpisodesResult } from './load-episodes';

const PENDING: EpisodesResult = { items: [], source: 'synthesized', provisional: false, failed: false };

/**
 * Follows the streamed episodes promise from a page load. Reads as an empty,
 * non-failed list while `pending`, so the detail can render at once and the
 * episode-dependent parts fill in when the promise settles. Re-subscribes when
 * the load re-runs (a retry's `invalidateAll`), going back to pending.
 *
 * Must be called during component initialisation. Under SSR the effect never
 * runs, so the server HTML is the pending state and the client resolves it.
 */
export function trackEpisodes(get: () => Promise<EpisodesResult>) {
	let result = $state<EpisodesResult | null>(null);

	$effect(() => {
		const promise = get();
		let stale = false;
		result = null;
		void promise.then((value) => {
			if (!stale) result = value;
		});
		return () => {
			stale = true;
		};
	});

	return {
		get pending() {
			return result === null;
		},
		get current(): EpisodesResult {
			return result ?? PENDING;
		}
	};
}
