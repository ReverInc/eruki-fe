const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
	'Jan',
	'Feb',
	'Mar',
	'Apr',
	'May',
	'Jun',
	'Jul',
	'Aug',
	'Sep',
	'Oct',
	'Nov',
	'Dec'
];

const pad2 = (n: number): string => String(n).padStart(2, '0');

export function formatCountdown(msUntil: number): string {
	if (msUntil < 60_000) return 'now';

	const totalMinutes = Math.floor(msUntil / 60_000);
	const days = Math.floor(totalMinutes / (24 * 60));
	const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
	const minutes = totalMinutes % 60;

	if (days >= 1) return `${days}d ${hours}h`;
	if (hours >= 1) return `${hours}h ${minutes}m`;
	return `${minutes}m`;
}

export function formatAbsolute(unixSec: number): string {
	const d = new Date(unixSec * 1000);
	const weekday = WEEKDAYS[d.getDay()];
	const month = MONTHS[d.getMonth()];
	const day = d.getDate();
	const hours = pad2(d.getHours());
	const minutes = pad2(d.getMinutes());
	return `${weekday}, ${month} ${day}, ${hours}:${minutes}`;
}

export function groupByHour<T extends { airingAt: number }>(
	items: T[]
): Array<{ hourLabel: string; items: T[] }> {
	const sorted = [...items].sort((a, b) => a.airingAt - b.airingAt);
	const groups: Array<{ hourLabel: string; items: T[] }> = [];

	for (const item of sorted) {
		const d = new Date(item.airingAt * 1000);
		const hourLabel = `${pad2(d.getHours())}:00`;
		const last = groups[groups.length - 1];
		if (last && last.hourLabel === hourLabel) {
			last.items.push(item);
		} else {
			groups.push({ hourLabel, items: [item] });
		}
	}

	return groups;
}

export function dayWindow(date: Date): { from: number; to: number } {
	const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0);
	const end = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1, 0, 0, 0);
	return {
		from: Math.floor(start.getTime() / 1000),
		to: Math.floor(end.getTime() / 1000)
	};
}

const DAY = 86400;

/**
 * The home page's "Latest episodes" rail looks backwards, unlike the weekly
 * schedule. Hour-aligned so the API's from/to cache key is stable.
 *
 * A 7-day window measured 128 airings on a live sample against a 15-item rail,
 * so the wider window is a floor, not a normal path. 14 days measured exactly
 * 250 - the server's hard ceiling - and truncation drops the far end of the
 * upstream paging rather than the newest airings, so a newest-first slice is
 * unaffected either way.
 */
export function latestWindow(now: Date, days: number): { from: number; to: number } {
	const to = Math.floor(now.getTime() / 1000 / 3600) * 3600;
	return { from: to - days * DAY, to };
}

export function newestFirst<T extends { airingAt: number }>(items: T[], limit: number): T[] {
	return [...items].sort((a, b) => b.airingAt - a.airingAt).slice(0, limit);
}

/** No-break spaces, so a date, or a time and its zone, never wraps apart. */
const keepTogether = (text: string): string => text.replace(/\s+/g, '\u00a0');

const DATE_FMT = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
const DATE_YEAR_FMT = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/**
 * "just now", "14m ago", "14h ago", "1 day ago", "6 days ago", then the date:
 * "12 Aug", or "12 Aug 2025" outside the year of `nowMs`. For times already past.
 */
export function formatAgo(unixSec: number, nowMs: number): string {
	const minutes = Math.floor((nowMs - unixSec * 1000) / 60_000);
	if (minutes < 1) return 'just now';
	if (minutes < 60) return `${minutes}m ago`;
	const hours = Math.floor(minutes / 60);
	if (hours < 24) return `${hours}h ago`;
	const days = Math.floor(hours / 24);
	if (days < 7) return days === 1 ? '1 day ago' : `${days} days ago`;
	const at = new Date(unixSec * 1000);
	const fmt = at.getFullYear() === new Date(nowMs).getFullYear() ? DATE_FMT : DATE_YEAR_FMT;
	return keepTogether(fmt.format(at));
}

const DAY_FMT = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const TIME_FMT = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });

/** "Tue 22 Dec" in the runtime's zone. Call it only in the browser. */
export function formatDay(unixSec: number): string {
	return keepTogether(DAY_FMT.format(unixSec * 1000).replace(',', ''));
}

/** "Tue 22 Dec, 14:00" in the runtime's zone. Call it only in the browser. */
export function formatDayTime(unixSec: number): string {
	return `${formatDay(unixSec)}, ${TIME_FMT.format(unixSec * 1000)}`;
}

/** "Tue 22 Dec, 14:00 GMT+7": an air time with the runtime's zone. Call it only in the browser. */
export function formatDayTimeZone(unixSec: number): string {
	return `${formatDayTime(unixSec)}\u00a0${zoneLabel()}`;
}

/** The runtime's zone as an offset, "GMT+7". */
export function zoneLabel(at = new Date()): string {
	return (
		new Intl.DateTimeFormat('en-GB', { timeZoneName: 'shortOffset' })
			.formatToParts(at)
			.find((p) => p.type === 'timeZoneName')?.value ?? ''
	);
}
