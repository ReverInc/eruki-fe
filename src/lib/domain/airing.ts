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
