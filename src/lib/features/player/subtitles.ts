import type { SubtitleTrack } from '$lib/api/schemas/stream';

const THUMBNAIL_URL_MARKERS = ['thumbnails.jpg', 'thumbnail.jpg', '#xywh', 'thumbnails.vtt'];
const THUMBNAIL_CUE_IMAGE = /thumbnails?\.(jpg|png|webp)/i;
const THUMBNAIL_CUE_XYWH = /#xywh=/;
const ENGLISH = /english/i;
const MIN_VTT_LENGTH = 50;

export function isThumbnailTrack(t: SubtitleTrack): boolean {
	return THUMBNAIL_URL_MARKERS.some((m) => t.file.includes(m));
}

export function isAiTrack(t: SubtitleTrack): boolean {
	return t.file.includes('/api/subtitle/id');
}

export function isValidVtt(text: string): boolean {
	if (text.length < MIN_VTT_LENGTH) return false;
	const head = text.slice(0, 500);
	if (THUMBNAIL_CUE_IMAGE.test(head) || THUMBNAIL_CUE_XYWH.test(head)) return false;
	return true;
}

export function pickDefaultIndex(tracks: SubtitleTrack[], valid: boolean[]): number {
	const defaultIdx = tracks.findIndex((t, i) => valid[i] && t.default);
	if (defaultIdx >= 0) return defaultIdx;
	const englishIdx = tracks.findIndex((t, i) => valid[i] && (ENGLISH.test(t.label) || ENGLISH.test(t.language)));
	if (englishIdx >= 0) return englishIdx;
	return valid.findIndex((v) => v);
}

export async function fetchTrackBlobUrl(
	t: SubtitleTrack,
	fetchFn: typeof fetch,
	toUrl: (u: string) => string,
	makeBlobUrl: (text: string) => string
): Promise<string | null> {
	try {
		const res = await fetchFn(toUrl(t.file));
		if (!res.ok) return null;
		const text = await res.text();
		if (!isValidVtt(text)) return null;
		return makeBlobUrl(text);
	} catch {
		return null;
	}
}
