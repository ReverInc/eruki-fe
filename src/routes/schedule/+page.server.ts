import type { PageServerLoad } from './$types';
import { getSchedule } from '#lib/api/endpoints/anime.ts';
import type { ScheduleItem } from '#lib/api/schemas/anime.ts';

const EMPTY: ScheduleItem[] = [];
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY = 86400;

/**
 * `?d=YYYY-MM-DD` is a calendar date in the viewer's own zone. The server
 * can't know that zone, so it works in plain calendar dates (UTC fields only)
 * and fetches the Sunday-to-Saturday week around the date with a day of
 * margin on each side. Every zone's local midnights fall within 14 hours of
 * UTC's, so the browser can cut its own days out of that window.
 */
function parseDate(raw: string | null): Date | null {
	const match = raw ? ISO_DATE_RE.exec(raw) : null;
	if (!match) return null;
	const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
	const date = new Date(Date.UTC(y, m - 1, d));
	return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d ? date : null;
}

function toISODate(date: Date): string {
	return date.toISOString().slice(0, 10);
}

export const load: PageServerLoad = async ({ url, fetch, setHeaders }) => {
	const picked = parseDate(url.searchParams.get('d'));
	const now = new Date();
	const selected = picked ?? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
	const weekStart = Math.floor(selected.getTime() / 1000) - selected.getUTCDay() * DAY;

	const schedule = await getSchedule({ fetch }, weekStart - DAY, weekStart + 8 * DAY).catch(() => null);
	// Only a real result is cached; the failure is not.
	if (schedule) setHeaders({ 'cache-control': 'public, s-maxage=300' });

	return {
		/** The date in the address, or null when the page should open on the viewer's today. */
		picked: picked ? toISODate(picked) : null,
		weekStart: toISODate(new Date(weekStart * 1000)),
		items: schedule?.items ?? EMPTY,
		failed: schedule === null
	};
};
