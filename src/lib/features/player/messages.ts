/**
 * Adapter for the iframe -> parent protocol. Five unrelated providers each
 * invented their own message format, so this tolerates: a stringified JSON
 * payload, one level of `{ type: 'PLAYER_EVENT', data }` wrapping, and three
 * spellings of "here is the current time". The dialect table is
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
 * A server with no known origin (`vidnest` today) can never be trusted: there
 * is nothing to compare against, and `event.origin` is attacker-controlled.
 */
export function isTrustedOrigin(eventOrigin: string, server: OriginSource | null): boolean {
	if (!server || server.origin === null) return false;
	return eventOrigin === server.origin;
}

function asFiniteNumber(value: unknown): number | null {
	return typeof value === 'number' && Number.isFinite(value) ? value : null;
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
		default:
			return null;
	}
}
