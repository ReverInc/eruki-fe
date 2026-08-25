import type { HandleFetch } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { env as privateEnv } from '$env/dynamic/private';
import { env as publicEnv } from '$env/dynamic/public';

const DEV_API_BASE = 'http://localhost:3000';

/**
 * Mirrors `resolveBase` in the API client: the localhost fallback is a dev
 * convenience, not a production default. Falling through to it on a deployed
 * build would leave SSR quietly fetching a host that does not exist, and
 * cookie forwarding below silently targeting the wrong origin.
 */
function resolveApiOrigin(): string {
	const base = privateEnv.API_BASE || publicEnv.PUBLIC_API_BASE || (dev ? DEV_API_BASE : null);
	if (!base) {
		throw new Error(
			'PUBLIC_API_BASE is not set. Set it to the API origin (e.g. https://eruki-api.walver.dev) in the deployment environment.'
		);
	}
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
