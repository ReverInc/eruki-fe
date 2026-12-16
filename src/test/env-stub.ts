// Vitest stand-in for SvelteKit's $app/env/public module.
// `export let` keeps a live binding, so setEnv changes what importers read.
export let PUBLIC_API_BASE: string | undefined;

export function setEnv(next: { PUBLIC_API_BASE?: string }): void {
	PUBLIC_API_BASE = next.PUBLIC_API_BASE;
}
