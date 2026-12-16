import { getSession, signOut } from '#lib/api/endpoints/auth.ts';

export interface SessionUser {
	id: string;
	email: string;
	name: string;
	image: string | null;
}

export const session: { user: SessionUser | null; loading: boolean } = $state({
	user: null,
	loading: false
});

export const authModalOpen: { value: boolean } = $state({ value: false });

export function openAuthModal(): void {
	authModalOpen.value = true;
}

let inFlight: Promise<void> | null = null;

export async function checkSession(): Promise<void> {
	if (inFlight) return inFlight;
	session.loading = true;
	inFlight = (async () => {
		try {
			const ctx = { fetch: window.fetch };
			const result = await getSession(ctx);
			session.user = result
				? { id: result.user.id, email: result.user.email, name: result.user.name, image: result.user.image }
				: null;
		} catch {
			session.user = null;
		} finally {
			session.loading = false;
			inFlight = null;
		}
	})();
	return inFlight;
}

export async function signOutUser(): Promise<void> {
	const ctx = { fetch: window.fetch };
	try {
		await signOut(ctx);
	} finally {
		session.user = null;
	}
}
