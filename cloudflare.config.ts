import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
	worker: {
		name: 'eruki-web',
		compatibilityDate: '2026-12-01',
		env: {
			PUBLIC_API_BASE: bindings.text('https://eruki-api.walver.dev')
		}
	}
});
