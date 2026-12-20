export type StatusKey = 'airing' | 'finished' | 'upcoming' | 'dropped';

const STATUS_KEYS: Record<string, StatusKey> = {
	RELEASING: 'airing',
	FINISHED: 'finished',
	NOT_YET_RELEASED: 'upcoming',
	CANCELLED: 'dropped',
	HIATUS: 'dropped'
};

export function statusKey(anilistStatus: string | null): StatusKey {
	return (anilistStatus ? STATUS_KEYS[anilistStatus] : undefined) ?? 'finished';
}

const STATUS_LABELS: Record<string, string> = {
	RELEASING: 'Airing',
	FINISHED: 'Finished',
	NOT_YET_RELEASED: 'Upcoming',
	CANCELLED: 'Cancelled',
	HIATUS: 'On hiatus'
};

export function statusLabel(anilistStatus: string | null): string {
	return (anilistStatus ? STATUS_LABELS[anilistStatus] : undefined) ?? 'Finished';
}

const FORMAT_LABELS: Record<string, string> = {
	TV: 'TV',
	MOVIE: 'Movie',
	OVA: 'OVA',
	ONA: 'ONA',
	SPECIAL: 'Special',
	TV_SHORT: 'TV short',
	MUSIC: 'Music'
};

export function humanizeFormat(format: string | null | undefined): string {
	if (!format) return '';
	return FORMAT_LABELS[format] ?? '';
}

/**
 * Formats that this app can actually play. `AnimeDetail.relations` is not
 * anime-only - a MANGA or NOVEL row carries an id from a different id space,
 * so linking it to /watch/{id} would open an unrelated anime or 404. Verified
 * live: Death Note's first relation is `{ id: 30021, format: 'MANGA' }`.
 */
const VIDEO_FORMATS = new Set(['TV', 'TV_SHORT', 'MOVIE', 'SPECIAL', 'OVA', 'ONA', 'MUSIC']);

export function isVideoFormat(format: string | null | undefined): boolean {
	return format !== null && format !== undefined && VIDEO_FORMATS.has(format);
}

const RELATION_LABELS: Record<string, string> = {
	SEQUEL: 'Sequel',
	PREQUEL: 'Prequel',
	SIDE_STORY: 'Side story',
	PARENT: 'Parent story',
	ALTERNATIVE: 'Alternative',
	SPIN_OFF: 'Spin-off',
	SUMMARY: 'Summary',
	ADAPTATION: 'Adaptation',
	OTHER: 'Other'
};

export function humanizeRelation(relationType: string | null | undefined): string {
	if (!relationType) return '';
	return RELATION_LABELS[relationType] ?? '';
}
