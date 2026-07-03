import { env } from '$env/dynamic/public';
import { z, type ZodType } from 'zod';

export class ApiError extends Error {
	readonly status: number;
	readonly body: unknown;

	constructor(status: number, body: unknown) {
		super(`API error ${status}`);
		this.name = 'ApiError';
		this.status = status;
		this.body = body;
	}
}

export interface Ctx {
	fetch: typeof globalThis.fetch;
	base?: string;
}

function resolveBase(ctx: Ctx): string {
	return ctx.base ?? env.PUBLIC_API_BASE ?? 'http://localhost:3000';
}

async function readErrorBody(res: Response): Promise<unknown> {
	const text = await res.text();
	try {
		return JSON.parse(text);
	} catch {
		return text;
	}
}

export async function apiGet<S extends ZodType>(
	ctx: Ctx,
	path: string,
	schema: S,
	init?: RequestInit
): Promise<z.infer<S>> {
	const base = resolveBase(ctx);
	const res = await ctx.fetch(`${base}${path}`, init);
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
	const res = await ctx.fetch(`${base}${path}`, {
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

export function proxyUrl(url: string, base?: string): string {
	if (!url) return '';
	if (url.includes('/api/subtitle/')) return url;
	const resolvedBase = base ?? env.PUBLIC_API_BASE ?? 'http://localhost:3000';
	return `${resolvedBase}/api/proxy?url=${encodeURIComponent(url)}`;
}
