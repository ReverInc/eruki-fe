import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

// History now lives in the Library; keep old links and bookmarks working.
export const load: PageServerLoad = () => {
	redirect(308, '/library');
};
