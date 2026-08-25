import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

// Plain-node unit tests for src/lib (domain, api). SvelteKit virtual modules
// are aliased to test stubs; component tests get their own project later.
// The svelte plugin is included (runes forced on) only so `.svelte.ts` rune
// stores (e.g. session.svelte.ts) can be imported directly by tests; it does
// not compile `.svelte` components for this project.
export default defineConfig({
	plugins: [
		svelte({
			compilerOptions: {
				runes: ({ filename }: { filename: string }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			}
		})
	],
	resolve: {
		alias: {
			$lib: fileURLToPath(new URL('./src/lib', import.meta.url)),
			'$env/dynamic/public': fileURLToPath(new URL('./src/test/env-stub.ts', import.meta.url)),
			'$env/dynamic/private': fileURLToPath(new URL('./src/test/env-stub.ts', import.meta.url)),
			'$app/environment': fileURLToPath(new URL('./src/test/app-environment-stub.ts', import.meta.url))
		}
	},
	test: {
		environment: 'node',
		include: ['src/**/*.test.ts'],
		passWithNoTests: true
	}
});
