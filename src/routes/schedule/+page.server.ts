import type { PageServerLoad } from './$types';
import { getSchedule } from '#lib/api/endpoints/anime.ts';
import type { ScheduleItem } from '#lib/api/schemas/anime.ts';

const EMPTY: ScheduleItem[] = [];
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

// Parses `?d=YYYY-MM-DD` as a LOCAL midnight Date, falling back to today when
// missing, malformed, or not a real calendar date (e.g. Feb 30).
function parseDate(raw: string | null): Date {
	const match = raw ? ISO_DATE_RE.exec(raw) : null;
	if (match) {
		const year = Number(match[1]);
		const month = Number(match[2]);
		const dayOfMonth = Number(match[3]);
		const date = new Date(year, month - 1, dayOfMonth);
		if (
			date.getFullYear() === year &&
			date.getMonth() === month - 1 &&
			date.getDate() === dayOfMonth
		) {
			return date;
		}
	}
	return new Date();
}

function toISODate(date: Date): string {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, '0');
	const d = String(date.getDate()).padStart(2, '0');
	return `${y}-${m}-${d}`;
}

export const load: PageServerLoad = async ({ url, fetch, setHeaders }) => {
	const selectedDate = parseDate(url.searchParams.get('d'));
	// Sun-Sat week containing the selected date, local midnight.
	const weekStartDate = new Date(
		selectedDate.getFullYear(),
		selectedDate.getMonth(),
		selectedDate.getDate() - selectedDate.getDay()
	);
	const weekStart = Math.floor(weekStartDate.getTime() / 1000);

	const schedule = await getSchedule({ fetch }, weekStart, weekStart + 7 * 86400).catch(() => null);
	// Only a real result is cached; the empty fallback is not.
	if (schedule) setHeaders({ 'cache-control': 'public, s-maxage=300' });

	return {
		selected: toISODate(selectedDate),
		weekStart,
		items: schedule?.items ?? EMPTY
	};
};
