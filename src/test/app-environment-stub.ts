// Vitest stand-in for SvelteKit's $app/environment virtual module.
// `dev` is true under test so the API base falls back to localhost instead of
// throwing, matching how the suite has always run.
export const dev = true;
export const browser = false;
export const building = false;
export const version = 'test';
