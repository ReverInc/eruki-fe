import {
	BooksIcon,
	CalendarBlankIcon,
	HouseIcon,
	MagnifyingGlassIcon
} from 'phosphor-svelte';

export type NavItem = { href: string; label: string; icon: typeof HouseIcon };

/** Header links on tablet and up, the bottom tab bar on phones. */
export const MAIN_NAV: NavItem[] = [
	{ href: '/', label: 'Home', icon: HouseIcon },
	{ href: '/search', label: 'Browse', icon: MagnifyingGlassIcon },
	{ href: '/schedule', label: 'Schedule', icon: CalendarBlankIcon },
	{ href: '/library', label: 'Library', icon: BooksIcon }
];

/** Home matches only itself; every other item matches its subpaths too. */
export function isActive(pathname: string, href: string): boolean {
	if (href === '/') return pathname === '/';
	return pathname === href || pathname.startsWith(`${href}/`);
}
