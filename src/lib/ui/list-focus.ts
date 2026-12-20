import { tick } from 'svelte';

// Removable cards and rows carry data-anime-id, and their only button removes them.
// When one goes, focus moves to a neighbour's remove button so it never falls to <body>.

export const removeButton = (animeId: number): string => `[data-anime-id="${animeId}"] button`;

/** Whether focus is inside the item for `animeId`, so its removal would drop it. */
export function holdsFocus(root: ParentNode | undefined, animeId: number): boolean {
	return root?.querySelector(`[data-anime-id="${animeId}"]`)?.contains(document.activeElement) ?? false;
}

/** The item focus moves to when `animeId` leaves `list`: the next one, else the previous one. */
export function neighbourId(list: { animeId: number }[], animeId: number): number | undefined {
	const i = list.findIndex((item) => item.animeId === animeId);
	return i === -1 ? undefined : (list[i + 1] ?? list[i - 1])?.animeId;
}

/** After the next render, focuses the first selector that matches inside `root`. */
export async function focusFirst(root: ParentNode | undefined, selectors: string[]): Promise<void> {
	await tick();
	for (const selector of selectors) {
		const el = root?.querySelector<HTMLElement>(selector);
		if (el) return el.focus();
	}
}
