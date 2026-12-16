import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_API_BASE: {
		public: true,
		description: 'API origin the browser uses, e.g. https://eruki-api.walver.dev',
		schema: (input) => input
	}
});
