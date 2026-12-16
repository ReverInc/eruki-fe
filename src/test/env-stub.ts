// Vitest stand-in for SvelteKit's $app/env/public and $app/env/private modules.
// `export let` keeps a live binding, so setEnv changes what importers read.
export let PUBLIC_API_BASE: string | undefined;
export let API_BASE: string | undefined;

export function setEnv(next: { PUBLIC_API_BASE?: string; API_BASE?: string }): void {
	PUBLIC_API_BASE = next.PUBLIC_API_BASE;
	API_BASE = next.API_BASE;
}
