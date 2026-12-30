import type { Attachment } from 'svelte/attachments';

/**
 * Shared scroll state and paging for horizontal rails (Rail.svelte, AiringNext.svelte).
 * Uses {@attach rail.track} on the scrollable list so start/end state updates on
 * scroll, resize, and item changes without duplicating observers in each component.
 */
export function createRailScroll() {
	let el: HTMLElement | undefined;
	let atStart = $state(true);
	let atEnd = $state(false);

	function update(): void {
		if (!el) return;
		atStart = el.scrollLeft <= 4;
		atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
	}

	function page(dir: 1 | -1): void {
		if (!el || (dir === 1 ? atEnd : atStart)) return;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: reduce ? 'auto' : 'smooth' });
	}

	const track: Attachment<HTMLElement> = (node) => {
		el = node;
		update();
		node.addEventListener('scroll', update, { passive: true });
		const ro = new ResizeObserver(update);
		ro.observe(node);
		const mo = new MutationObserver(update);
		mo.observe(node, { childList: true });
		return () => {
			node.removeEventListener('scroll', update);
			ro.disconnect();
			mo.disconnect();
			if (el === node) el = undefined;
		};
	};

	return {
		get atStart() {
			return atStart;
		},
		get atEnd() {
			return atEnd;
		},
		page,
		track
	};
}
