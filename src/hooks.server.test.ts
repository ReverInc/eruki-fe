import { describe, expect, it } from 'vitest';
import { forwardHeaders } from './hooks.server';

describe('forwardHeaders', () => {
	const apiOrigin = 'http://localhost:3000';

	it('forwards cookie and origin headers onto matching-origin requests', () => {
		const incoming = new Request('https://eruki.tv/', {
			headers: { cookie: 'session=abc', origin: 'https://eruki.tv' }
		});
		const outgoing = new Request(`${apiOrigin}/api/anime/trending`);

		const result = forwardHeaders(outgoing, { request: incoming }, apiOrigin);

		expect(result.headers.get('cookie')).toBe('session=abc');
		expect(result.headers.get('origin')).toBe('https://eruki.tv');
	});

	it('leaves requests to a different origin untouched', () => {
		const incoming = new Request('https://eruki.tv/', {
			headers: { cookie: 'session=abc', origin: 'https://eruki.tv' }
		});
		const outgoing = new Request('https://cdn.example.com/asset.js');

		const result = forwardHeaders(outgoing, { request: incoming }, apiOrigin);

		expect(result).toBe(outgoing);
		expect(result.headers.has('cookie')).toBe(false);
	});

	it('does not set a cookie header when the incoming request has none', () => {
		const incoming = new Request('https://eruki.tv/');
		const outgoing = new Request(`${apiOrigin}/api/anime/trending`);

		const result = forwardHeaders(outgoing, { request: incoming }, apiOrigin);

		expect(result.headers.has('cookie')).toBe(false);
	});
});
