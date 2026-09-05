/**
 * Adapter for the iframe -> parent protocol. Unrelated providers each invented
 * their own message format, so this tolerates: a stringified JSON payload, one
 * level of `{ type: 'PLAYER_EVENT', data }` wrapping, four spellings of "here is
 * the current time" (`currentTime`, `time`, and anilink's `position`), and both
 * bare and namespaced event names. The dialect table is
 * `eruki-be/docs/research/03-video-embed-strategy.md`.
 *
 * Anything unrecognised returns `null` and is dropped. A provider that posts
 * something new is silently ignored rather than misread.
 */

export type PlayerEvent =
	| { kind: 'progress'; currentTime: number; duration: number | null }
	| { kind: 'ended'; duration: number | null }
	| { kind: 'error' };

export interface OriginSource {
	origin: string | null;
}

/**
 * The allowlist is keyed to the currently selected server rather than being a
 * global set of every provider origin, so a backgrounded or swapped-out embed
 * cannot spoof progress for the one on screen.
 *
 * A server with no known origin (`4animo` today - vidnest is disabled
 * server-side) can never be trusted: there is nothing to compare against, and
 * `event.origin` is attacker-controlled. 4animo streams normally but posts
 * nothing, so dropping its messages costs no progress that would otherwise
 * have been recorded.
 */
export function isTrustedOrigin(eventOrigin: string, server: OriginSource | null): boolean {
	if (!server || server.origin === null) return false;
	return eventOrigin === server.origin;
}

function asFiniteNumber(value: unknown): number | null {
	return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function asRecord(value: unknown): Record<string, unknown> | null {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
	return value as Record<string, unknown>;
}

function unwrap(raw: unknown): Record<string, unknown> | null {
	let message = raw;

	if (typeof message === 'string') {
		try {
			message = JSON.parse(message);
		} catch {
			return null;
		}
	}

	if (typeof message !== 'object' || message === null || Array.isArray(message)) return null;
	const outer = message as Record<string, unknown>;

	// Exactly one level, as the reference handler does - a second wrapper is not
	// a dialect anyone has been observed sending.
	if (outer.type === 'PLAYER_EVENT') {
		const data = outer.data;
		if (typeof data !== 'object' || data === null || Array.isArray(data)) return null;
		return data as Record<string, unknown>;
	}

	return outer;
}

export function parsePlayerMessage(raw: unknown): PlayerEvent | null {
	const message = unwrap(raw);
	if (!message) return null;

	const name = message.event ?? message.type;
	if (typeof name !== 'string') return null;

	const duration = asFiniteNumber(message.duration);

	switch (name) {
		case 'time':
		case 'timeupdate':
		case 'watching-log': {
			// `time` carries `{ time }`, the other two carry `{ currentTime }`.
			const currentTime = asFiniteNumber(message.currentTime) ?? asFiniteNumber(message.time);
			if (currentTime === null || currentTime < 0) return null;
			return { kind: 'progress', currentTime, duration };
		}
		case 'complete':
		case 'ended':
			return { kind: 'ended', duration };
		case 'error':
			return { kind: 'error' };

		// anilink namespaces its events and nests the values under `payload`, so
		// neither the name nor the fields collide with the dialects above.
		case 'anilink-player:progress': {
			const payload = asRecord(message.payload);
			if (!payload) return null;
			const position = asFiniteNumber(payload.position);
			if (position === null || position < 0) return null;
			return { kind: 'progress', currentTime: position, duration: asFiniteNumber(payload.duration) };
		}
		// The error payload shape was never captured, so nothing is read from it.
		case 'anilink-player:error':
			return { kind: 'error' };
		// `markerschange` and `serverschange` are diagnostic; see the note on skip
		// markers below. Both fall through to `default` and are dropped.
		default:
			return null;
	}
}

/**
 * Why anilink's `markerschange` is deliberately not wired into the skip path.
 *
 * `skipTarget` in `skip.ts` is already unwired: nothing in the embed protocol
 * can command a seek, so skip times render as static labels only. Ingesting
 * anilink's markers could therefore change what the labels *say*, never what
 * the player does.
 *
 * Those labels come from `/api/skip` (AniSkip), which is keyed to the anime and
 * episode and is the same for every provider. anilink's markers are per-provider
 * and arrive mid-playback, so wiring them in would make the intro/outro times
 * shift when the viewer switches servers - the same episode describing itself
 * differently depending on which iframe is mounted. One consistent source beats
 * a second one that only sometimes disagrees.
 *
 * Every observation of `markers` so far has been an empty array, so there is
 * also nothing to verify a wiring against.
 */
