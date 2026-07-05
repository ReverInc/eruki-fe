// Client-side user preferences, persisted to localStorage. All reads/writes are
// defensive (SSR has no localStorage; private mode can throw) and fall back to the
// caller's default so a missing/blocked store never breaks the page.
export type PrefKey =
	| 'pref:category'
	| 'pref:autoplay'
	| 'pref:autonext'
	| 'pref:autoskip'
	| 'pref:spoilers'
	| 'pref:epview'
	| 'pref:quality';

function hasLocalStorage(): boolean {
	try {
		return typeof localStorage !== 'undefined';
	} catch {
		return false;
	}
}

export function getPref(key: PrefKey, fallback: string): string {
	if (!hasLocalStorage()) return fallback;
	try {
		return localStorage.getItem(key) ?? fallback;
	} catch {
		return fallback;
	}
}

export function setPref(key: PrefKey, value: string): void {
	if (!hasLocalStorage()) return;
	try {
		localStorage.setItem(key, value);
	} catch {
		/* non-fatal */
	}
}
