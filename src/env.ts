import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	API_BASE: {
		description: 'Server-side API origin for SSR fetches. Falls back to PUBLIC_API_BASE.',
		schema: (input) => input
	},
	PUBLIC_API_BASE: {
		public: true,
		description: 'API origin the browser uses, e.g. https://eruki-api.walver.dev',
		schema: (input) => input
	}
});
