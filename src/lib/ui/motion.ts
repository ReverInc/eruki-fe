// Svelte's JS transitions and animate:flip run on the Web Animations API, which neither reads
// the duration tokens nor obeys app.css's prefers-reduced-motion rule, so they take both from here.
// Items closing a gap move between two layouts, so they take --ease-in-out (.65,0,.35,1), which
// is this cubic: slow off the mark, so a removed item has faded before its neighbours arrive.
export { cubicInOut as easeInOut } from 'svelte/easing';

/** A duration token from app.css in ms, or 0 under reduced motion. */
export function motionMs(token: 'fast' | 'base' | 'slow'): number {
	if (typeof window === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
	return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--duration-${token}`)) || 0;
}
