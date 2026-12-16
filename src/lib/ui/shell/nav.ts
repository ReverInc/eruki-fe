import {
  CalendarBlankIcon,
  ClockCounterClockwiseIcon,
  HouseIcon,
  MagnifyingGlassIcon,
  SparkleIcon,
} from "phosphor-svelte";

export type NavItem = { href: string; label: string; icon: typeof HouseIcon };

/** Header links on tablet and up. */
export const MAIN_NAV: NavItem[] = [
  { href: "/", label: "Home", icon: HouseIcon },
  { href: "/seasonal", label: "Seasonal", icon: SparkleIcon },
  { href: "/schedule", label: "Schedule", icon: CalendarBlankIcon },
  { href: "/history", label: "History", icon: ClockCounterClockwiseIcon },
];

/** Bottom tab bar on phones. Search takes Seasonal's place; Home links to Seasonal. */
export const TAB_NAV: NavItem[] = [
  { href: "/", label: "Home", icon: HouseIcon },
  { href: "/search", label: "Search", icon: MagnifyingGlassIcon },
  { href: "/schedule", label: "Schedule", icon: CalendarBlankIcon },
  { href: "/history", label: "History", icon: ClockCounterClockwiseIcon },
];

/** Home matches only itself; every other item matches its subpaths too. */
export function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
