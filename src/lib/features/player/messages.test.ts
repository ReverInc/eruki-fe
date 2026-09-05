import { describe, expect, it } from 'vitest';
import { isTrustedOrigin, parsePlayerMessage } from './messages';

const megaplay = { id: 'megaplay', origin: 'https://megaplay.buzz' };
// The live origin-less provider is now 4animo; vidnest is disabled server-side.
const originless = { id: '4animo', origin: null };

describe('isTrustedOrigin', () => {
	it('accepts a message from the selected server origin', () => {
		expect(isTrustedOrigin('https://megaplay.buzz', megaplay)).toBe(true);
	});

	// The allowlist is keyed to the currently selected server, not a global set:
	// a backgrounded or swapped-out embed must not be able to post progress.
	it('rejects a message from a different provider origin', () => {
		expect(isTrustedOrigin('https://tryembed.us.cc', megaplay)).toBe(false);
	});

	it('rejects everything when the selected server has no known origin', () => {
		expect(isTrustedOrigin('https://4animo.net', originless)).toBe(false);
		expect(isTrustedOrigin('null', originless)).toBe(false);
	});

	it('rejects when no server is selected', () => {
		expect(isTrustedOrigin('https://megaplay.buzz', null)).toBe(false);
	});

	it('does not treat a prefix match as the same origin', () => {
		expect(isTrustedOrigin('https://megaplay.buzz.evil.test', megaplay)).toBe(false);
	});
});

describe('parsePlayerMessage', () => {
	// Measured from tryembed during backend task 19: 159 of 160 messages.
	it('reads the measured tryembed shape', () => {
		expect(
			parsePlayerMessage({
				type: 'PLAYER_EVENT',
				data: { event: 'timeupdate', currentTime: 452.5, duration: 1446.95 }
			})
		).toEqual({ kind: 'progress', currentTime: 452.5, duration: 1446.95 });
	});

	it('unwraps exactly one PLAYER_EVENT level', () => {
		const doubleWrapped = {
			type: 'PLAYER_EVENT',
			data: { type: 'PLAYER_EVENT', data: { event: 'timeupdate', currentTime: 10 } }
		};
		expect(parsePlayerMessage(doubleWrapped)).toBeNull();
	});

	it('parses a stringified payload', () => {
		expect(parsePlayerMessage(JSON.stringify({ type: 'time', time: 61 }))).toEqual({
			kind: 'progress',
			currentTime: 61,
			duration: null
		});
	});

	it('ignores a string that is not JSON', () => {
		expect(parsePlayerMessage('hello')).toBeNull();
	});

	it('reads the time dialect', () => {
		expect(parsePlayerMessage({ type: 'time', time: 12.5 })).toEqual({
			kind: 'progress',
			currentTime: 12.5,
			duration: null
		});
	});

	it('reads the watching-log dialect', () => {
		expect(parsePlayerMessage({ type: 'watching-log', currentTime: 300 })).toEqual({
			kind: 'progress',
			currentTime: 300,
			duration: null
		});
	});

	it.each(['complete', 'ended'])('reads the %s dialect', (name) => {
		expect(parsePlayerMessage({ type: name, duration: 1447 })).toEqual({
			kind: 'ended',
			duration: 1447
		});
	});

	it('reads an ended event with no duration', () => {
		expect(parsePlayerMessage({ type: 'ended' })).toEqual({ kind: 'ended', duration: null });
	});

	it('reads the error dialect', () => {
		expect(parsePlayerMessage({ type: 'error' })).toEqual({ kind: 'error' });
	});

	// Measured from yenime: a PLAYER_EVENT carrying event 'play'. Nothing to
	// record, so it must be ignored rather than treated as progress at 0.
	it('ignores an unknown event name', () => {
		expect(parsePlayerMessage({ type: 'PLAYER_EVENT', data: { event: 'play' } })).toBeNull();
	});

	it.each([null, undefined, 42, [], { data: {} }, { type: 'PLAYER_EVENT' }])(
		'ignores the junk payload %s',
		(payload) => {
			expect(parsePlayerMessage(payload)).toBeNull();
		}
	);

	it('ignores a progress event with a non-numeric time', () => {
		expect(parsePlayerMessage({ type: 'timeupdate', currentTime: 'lots' })).toBeNull();
		expect(parsePlayerMessage({ type: 'time', time: Number.NaN })).toBeNull();
	});

	it('ignores a negative time', () => {
		expect(parsePlayerMessage({ type: 'timeupdate', currentTime: -5 })).toBeNull();
	});

	it('drops a non-numeric duration rather than the whole event', () => {
		expect(parsePlayerMessage({ type: 'timeupdate', currentTime: 10, duration: 'unknown' })).toEqual({
			kind: 'progress',
			currentTime: 10,
			duration: null
		});
	});
});

describe('parsePlayerMessage: anilink dialect', () => {
	// Measured 2026-09-05 in a sandboxed iframe from https://anilink.cc.
	// Three departures from every other dialect at once: the values sit under
	// `payload`, the time field is spelled `position`, and the type string is
	// namespaced so it cannot collide with the bare event names.
	const progress = {
		type: 'anilink-player:progress',
		payload: {
			anilistId: 198409,
			episodeNumber: 9,
			variant: 'sub',
			position: 20.032465,
			duration: 1420.061995
		}
	};

	it('reads a progress event from the payload', () => {
		expect(parsePlayerMessage(progress)).toEqual({
			kind: 'progress',
			currentTime: 20.032465,
			duration: 1420.061995
		});
	});

	it('reads the same event when posted as a JSON string', () => {
		expect(parsePlayerMessage(JSON.stringify(progress))).toEqual({
			kind: 'progress',
			currentTime: 20.032465,
			duration: 1420.061995
		});
	});

	it('reports a progress event with no duration rather than dropping it', () => {
		const { duration, ...rest } = progress.payload;
		expect(parsePlayerMessage({ ...progress, payload: rest })).toEqual({
			kind: 'progress',
			currentTime: 20.032465,
			duration: null
		});
	});

	it('reads an error event', () => {
		expect(parsePlayerMessage({ type: 'anilink-player:error', payload: {} })).toEqual({
			kind: 'error'
		});
	});

	// The error payload shape was never captured, so nothing may be read from it.
	it.each([undefined, null, 'boom', 42, []])(
		'reads an error event whatever the payload is (%s)',
		(payload) => {
			expect(parsePlayerMessage({ type: 'anilink-player:error', payload })).toEqual({
				kind: 'error'
			});
		}
	);

	// Diagnostic only - dropping them is the intended behaviour, not an oversight.
	it('ignores markerschange', () => {
		expect(
			parsePlayerMessage({
				type: 'anilink-player:markerschange',
				payload: { anilistId: 198409, episodeNumber: 9, variant: 'sub', markers: [] }
			})
		).toBeNull();
	});

	it('ignores serverschange', () => {
		expect(
			parsePlayerMessage({
				type: 'anilink-player:serverschange',
				payload: { anilistId: 198409, checkingServerKey: 'bonk', servers: [] }
			})
		).toBeNull();
	});

	it.each([undefined, null, 'nope', 42, []])(
		'ignores a progress event whose payload is missing or malformed (%s)',
		(payload) => {
			expect(parsePlayerMessage({ type: 'anilink-player:progress', payload })).toBeNull();
		}
	);

	it('ignores a progress event with a non-numeric position', () => {
		expect(
			parsePlayerMessage({ type: 'anilink-player:progress', payload: { position: 'halfway' } })
		).toBeNull();
	});

	it('ignores a negative position', () => {
		expect(
			parsePlayerMessage({ type: 'anilink-player:progress', payload: { position: -5 } })
		).toBeNull();
	});

	// `position` belongs to this dialect only; it must not leak into the others.
	it('does not read position from a bare timeupdate', () => {
		expect(parsePlayerMessage({ type: 'timeupdate', position: 30 })).toBeNull();
	});

	it('ignores an unknown anilink event', () => {
		expect(
			parsePlayerMessage({ type: 'anilink-player:seeked', payload: { position: 30 } })
		).toBeNull();
	});
});
