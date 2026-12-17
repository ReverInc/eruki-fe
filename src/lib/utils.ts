import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// The type scale's role names (app.css, DESIGN.md Type). Without them tailwind-merge reads
// text-card as a colour and drops text-on-accent from the same class list. tv() recipes
// pass this merger too, since tailwind-variants otherwise uses its own.
export const twMerge = extendTailwindMerge({
	extend: {
		theme: {
			text: ['display-xl', 'display', 'title', 'heading', 'figure-lg', 'figure', 'figure-sm', 'body', 'card', 'small', 'label', 'caption']
		}
	}
});

/** Joins class names and lets later Tailwind utilities win over earlier ones. */
export function cn(...inputs: ClassValue[]): string {
	return twMerge(clsx(inputs));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChild<T> = T extends { child?: any } ? Omit<T, 'child'> : T;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChildren<T> = T extends { children?: any } ? Omit<T, 'children'> : T;
export type WithoutChildrenOrChild<T> = WithoutChildren<WithoutChild<T>>;
export type WithElementRef<T, U extends HTMLElement = HTMLElement> = T & { ref?: U | null };
