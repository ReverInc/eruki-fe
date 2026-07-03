import type { HandleFetch } from '@sveltejs/kit';
import { env as privateEnv } from '$env/dynamic/private';
import { env as publicEnv } from '$env/dynamic/public';

const DEFAULT_API_BASE = 'http://localhost:3000';

function resolveApiOrigin(): string {
	const base = privateEnv.API_BASE || publicEnv.PUBLIC_API_BASE || DEFAULT_API_BASE;
	return new URL(base).origin;
}

/**
 * Forwards the incoming request's cookie and origin headers onto an outgoing
 * request, but only when that outgoing request targets the API origin.
 * Requests to any other origin are returned untouched.
 */
export function forwardHeaders(
	request: Request,
	event: { request: Request },
	apiOrigin: string
): Request {
	if (new URL(request.url).origin !== apiOrigin) {
		return request;
	}

	const headers = new Headers(request.headers);
	const cookie = event.request.headers.get('cookie');
	const origin = event.request.headers.get('origin');
	if (cookie) headers.set('cookie', cookie);
	if (origin) headers.set('origin', origin);

	return new Request(request, { headers });
}

export const handleFetch: HandleFetch = ({ request, event, fetch }) => {
	const apiOrigin = resolveApiOrigin();
	return fetch(forwardHeaders(request, event, apiOrigin));
};
