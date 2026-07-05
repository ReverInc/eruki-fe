import { describe, expect, it, vi } from 'vitest';
import type { SubtitleTrack } from '$lib/api/schemas/stream';
import {
	fetchTrackBlobUrl,
	isAiTrack,
	isThumbnailTrack,
	isValidVtt,
	pickDefaultIndex
} from './subtitles';

const track = (over: Partial<SubtitleTrack>): SubtitleTrack => ({
	file: 'https://cdn.example.com/en.vtt',
	label: 'English',
	language: 'en',
	default: false,
	...over
});

const GOOD_VTT = 'WEBVTT\n\n00:00:01.000 --> 00:00:04.000\nHello there, this line is definitely long enough.\n';
const XYWH_VTT = 'WEBVTT\n\n00:00:00.000 --> 00:00:02.000\nsprite.jpg#xywh=0,0,160,90\n';
const SHORT_VTT = 'WEBVTT\ntoo short';

describe('isThumbnailTrack', () => {
	it('flags thumbnails.jpg urls', () => {
		expect(isThumbnailTrack(track({ file: 'https://cdn.example.com/thumbnails.jpg' }))).toBe(true);
	});
	it('flags thumbnail.jpg urls', () => {
		expect(isThumbnailTrack(track({ file: 'https://cdn.example.com/thumbnail.jpg' }))).toBe(true);
	});
	it('flags #xywh urls', () => {
		expect(isThumbnailTrack(track({ file: 'https://cdn.example.com/sprite.vtt#xywh=0,0,10,10' }))).toBe(true);
	});
	it('flags thumbnails.vtt urls', () => {
		expect(isThumbnailTrack(track({ file: 'https://cdn.example.com/thumbnails.vtt' }))).toBe(true);
	});
	it('does not flag a normal subtitle url', () => {
		expect(isThumbnailTrack(track({ file: 'https://cdn.example.com/en.vtt' }))).toBe(false);
	});
});

describe('isAiTrack', () => {
	it('flags the id machine-translation endpoint', () => {
		expect(isAiTrack(track({ file: '/api/subtitle/id/abc123' }))).toBe(true);
	});
	it('does not flag other subtitle endpoints', () => {
		expect(isAiTrack(track({ file: '/api/subtitle/en/abc123' }))).toBe(false);
	});
	it('does not flag a plain cdn url', () => {
		expect(isAiTrack(track({ file: 'https://cdn.example.com/en.vtt' }))).toBe(false);
	});
});

describe('isValidVtt', () => {
	it('rejects text shorter than 50 chars', () => {
		expect(isValidVtt(SHORT_VTT)).toBe(false);
	});
	it('rejects thumbnail-sprite vtt content (xywh cues)', () => {
		expect(isValidVtt(XYWH_VTT.padEnd(60, ' '))).toBe(false);
	});
	it('rejects content referencing a thumbnail image in the cue', () => {
		const text = 'WEBVTT\n\n00:00:00.000 --> 00:00:02.000\nthumbnails.jpg is the sprite sheet here padding';
		expect(isValidVtt(text)).toBe(false);
	});
	it('accepts a normal, long-enough vtt body', () => {
		expect(isValidVtt(GOOD_VTT)).toBe(true);
	});
});

describe('pickDefaultIndex', () => {
	it('prefers the server default track when valid', () => {
		const tracks = [track({ label: 'English' }), track({ label: 'Indonesian', default: true })];
		expect(pickDefaultIndex(tracks, [true, true])).toBe(1);
	});
	it('skips a server default that is not valid yet', () => {
		const tracks = [track({ label: 'English' }), track({ label: 'Indonesian', default: true })];
		expect(pickDefaultIndex(tracks, [true, false])).toBe(0);
	});
	it('falls back to an English label when no default is valid', () => {
		const tracks = [track({ label: 'French', language: 'fr' }), track({ label: 'English', language: 'en' })];
		expect(pickDefaultIndex(tracks, [true, true])).toBe(1);
	});
	it('matches English via language when label does not say so', () => {
		const tracks = [track({ label: 'Track 1', language: 'en' })];
		expect(pickDefaultIndex(tracks, [true])).toBe(0);
	});
	it('falls back to the first valid track when no default and no English', () => {
		const tracks = [track({ label: 'French', language: 'fr' }), track({ label: 'German', language: 'de' })];
		expect(pickDefaultIndex(tracks, [false, true])).toBe(1);
	});
	it('returns -1 when no track is valid', () => {
		const tracks = [track({ default: true }), track({ label: 'English' })];
		expect(pickDefaultIndex(tracks, [false, false])).toBe(-1);
	});
});

describe('fetchTrackBlobUrl', () => {
	const toUrl = (u: string) => `proxied:${u}`;

	it('returns a blob url for a valid vtt response', async () => {
		const fetchFn = vi.fn().mockResolvedValue({ ok: true, text: async () => GOOD_VTT });
		const makeBlobUrl = vi.fn().mockReturnValue('blob:1');
		const result = await fetchTrackBlobUrl(track({}), fetchFn, toUrl, makeBlobUrl);
		expect(result).toBe('blob:1');
		expect(fetchFn).toHaveBeenCalledWith('proxied:https://cdn.example.com/en.vtt');
		expect(makeBlobUrl).toHaveBeenCalledWith(GOOD_VTT);
	});

	it('returns null when the response is not ok', async () => {
		const fetchFn = vi.fn().mockResolvedValue({ ok: false, text: async () => GOOD_VTT });
		const result = await fetchTrackBlobUrl(track({}), fetchFn, toUrl, vi.fn());
		expect(result).toBeNull();
	});

	it('returns null when fetch throws', async () => {
		const fetchFn = vi.fn().mockRejectedValue(new Error('network down'));
		const result = await fetchTrackBlobUrl(track({}), fetchFn, toUrl, vi.fn());
		expect(result).toBeNull();
	});

	it('returns null when the content is not a valid vtt', async () => {
		const fetchFn = vi.fn().mockResolvedValue({ ok: true, text: async () => SHORT_VTT });
		const makeBlobUrl = vi.fn();
		const result = await fetchTrackBlobUrl(track({}), fetchFn, toUrl, makeBlobUrl);
		expect(result).toBeNull();
		expect(makeBlobUrl).not.toHaveBeenCalled();
	});
});
