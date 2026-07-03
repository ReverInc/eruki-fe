import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Plain-node unit tests for src/lib (domain, api). SvelteKit virtual modules
// are aliased to test stubs; component tests get their own project later.
export default defineConfig({
	resolve: {
		alias: {
			$lib: fileURLToPath(new URL('./src/lib', import.meta.url)),
			'$env/dynamic/public': fileURLToPath(new URL('./src/test/env-stub.ts', import.meta.url)),
			'$env/dynamic/private': fileURLToPath(new URL('./src/test/env-stub.ts', import.meta.url))
		}
	},
	test: {
		environment: 'node',
		include: ['src/**/*.test.ts'],
		passWithNoTests: true
	}
});
