import { dev } from '$app/environment';
import { env } from '$env/dynamic/public';
import { z, type ZodType } from 'zod';

/**
 * Backend errors are `{ error: { code, message } }` with a SCREAMING_SNAKE
 * `code` that is the stable, machine-readable part. better-auth's own routes
 * (`/api/auth/*`) do NOT use that envelope, so `code` is null for those and
 * callers must read `body` directly.
 */
export type ApiErrorCode =
	| 'BAD_REQUEST'
	| 'UNAUTHORIZED'
	| 'NOT_FOUND'
	| 'RATE_LIMITED'
	| 'INTERNAL'
	| 'UPSTREAM_ERROR';

export class ApiError extends Error {
	readonly status: number;
	readonly body: unknown;
	readonly code: string | null;

	constructor(status: number, body: unknown) {
		super(`API error ${status}`);
		this.name = 'ApiError';
		this.status = status;
		this.body = body;
		this.code = readErrorCode(body);
	}
}

function readErrorCode(body: unknown): string | null {
	if (typeof body !== 'object' || body === null) return null;
	const error = (body as { error?: unknown }).error;
	if (typeof error !== 'object' || error === null) return null;
	const code = (error as { code?: unknown }).code;
	return typeof code === 'string' ? code : null;
}

/**
 * Human-readable message from either dialect: the envelope's
 * `error.message`, or a top-level `message` as better-auth sends.
 */
export function errorMessage(body: unknown, fallback: string): string {
	if (typeof body !== 'object' || body === null) return fallback;
	const error = (body as { error?: unknown }).error;
	if (typeof error === 'object' && error !== null) {
		const message = (error as { message?: unknown }).message;
		if (typeof message === 'string' && message.length > 0) return message;
	}
	const top = (body as { message?: unknown }).message;
	if (typeof top === 'string' && top.length > 0) return top;
	return fallback;
}

export interface Ctx {
	fetch: typeof globalThis.fetch;
	base?: string;
}

export interface RequestOpts {
	/** Send the session cookie. Required on /api/auth/* and every /api/user/* route. */
	auth?: boolean;
	init?: RequestInit;
}

const DEV_API_BASE = 'http://localhost:3000';

/**
 * A missing `PUBLIC_API_BASE` used to fall through to localhost everywhere,
 * which meant a deployment with the variable unset still built, rendered and
 * looked healthy while quietly talking to a host that does not exist. That is
 * the silent-failure class this codebase keeps designing against, so outside
 * dev it is now loud.
 *
 * The localhost fallback survives for `dev` only. A deployed preview that
 * genuinely wants a different API just sets the variable - an explicit value is
 * always honoured, whatever it points at.
 */
function resolveBase(ctx: Ctx): string {
	if (ctx.base) return ctx.base;
	if (env.PUBLIC_API_BASE) return env.PUBLIC_API_BASE;
	if (dev) return DEV_API_BASE;
	throw new Error(
		'PUBLIC_API_BASE is not set. Set it to the API origin (e.g. https://eruki-api.walver.dev) in the deployment environment.'
	);
}

/**
 * Calls `ctx.fetch` detached from `ctx`. Browsers throw "Illegal invocation"
 * when `window.fetch` runs with any `this` other than the window, and callers
 * pass `{ fetch: window.fetch }`, so `ctx.fetch(...)` broke every client-side
 * call (search, embeds, skip times) while SSR, using SvelteKit's fetch, kept
 * working.
 */
function send(ctx: Ctx, url: string, init?: RequestInit): Promise<Response> {
	const doFetch = ctx.fetch;
	return doFetch(url, init);
}

async function readErrorBody(res: Response): Promise<unknown> {
	const text = await res.text();
	try {
		return JSON.parse(text);
	} catch {
		return text;
	}
}

function withCredentials(init: RequestInit | undefined, auth: boolean | undefined): RequestInit | undefined {
	if (!auth) return init;
	return { ...init, credentials: 'include' };
}

export async function apiGet<S extends ZodType>(
	ctx: Ctx,
	path: string,
	schema: S,
	opts?: RequestOpts
): Promise<z.infer<S>> {
	const base = resolveBase(ctx);
	const res = await send(ctx, `${base}${path}`, withCredentials(opts?.init, opts?.auth));
	if (!res.ok) {
		throw new ApiError(res.status, await readErrorBody(res));
	}
	const json = await res.json();
	return schema.parse(json);
}

export async function apiSend<S extends ZodType>(
	ctx: Ctx,
	path: string,
	schema: S,
	opts: { method: string; body?: unknown }
): Promise<z.infer<S>> {
	const base = resolveBase(ctx);
	const res = await send(ctx, `${base}${path}`, {
		method: opts.method,
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(opts.body ?? {}),
		credentials: 'include'
	});
	if (!res.ok) {
		throw new ApiError(res.status, await readErrorBody(res));
	}
	const json = await res.json();
	return schema.parse(json);
}
