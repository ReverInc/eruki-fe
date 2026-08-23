import { describe, expect, it } from 'vitest';
import { isTrustedOrigin, parsePlayerMessage } from './messages';

const megaplay = { id: 'megaplay', origin: 'https://megaplay.buzz' };
const vidnest = { id: 'vidnest', origin: null };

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
		expect(isTrustedOrigin('https://vidnest.fun', vidnest)).toBe(false);
		expect(isTrustedOrigin('null', vidnest)).toBe(false);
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
