export type StatusKey = 'airing' | 'finished' | 'upcoming' | 'dropped';

const STATUS_KEYS: Record<string, StatusKey> = {
	RELEASING: 'airing',
	FINISHED: 'finished',
	NOT_YET_RELEASED: 'upcoming',
	CANCELLED: 'dropped',
	HIATUS: 'dropped'
};

export function statusKey(anilistStatus: string): StatusKey {
	return STATUS_KEYS[anilistStatus] ?? 'finished';
}

const STATUS_LABELS: Record<string, string> = {
	RELEASING: 'Airing',
	FINISHED: 'Finished',
	NOT_YET_RELEASED: 'Upcoming',
	CANCELLED: 'Cancelled',
	HIATUS: 'On hiatus'
};

export function statusLabel(anilistStatus: string): string {
	return STATUS_LABELS[anilistStatus] ?? 'Finished';
}

const FORMAT_LABELS: Record<string, string> = {
	TV: 'TV',
	MOVIE: 'Movie',
	OVA: 'OVA',
	ONA: 'ONA',
	SPECIAL: 'Special',
	TV_SHORT: 'TV Short',
	MUSIC: 'Music'
};

export function humanizeFormat(format: string | null | undefined): string {
	if (!format) return '';
	return FORMAT_LABELS[format] ?? '';
}
