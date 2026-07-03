import { z } from 'zod';

export const StreamSourceSchema = z.looseObject({
	url: z.string(),
	masterUrl: z.string().nullable(),
	type: z.string(),
	referer: z.string(),
	cdnHost: z.string().optional(),
	ja3EgressRequired: z.boolean().optional()
});

export const SubtitleTrackSchema = z.looseObject({
	file: z.string(),
	label: z.string(),
	language: z.string(),
	default: z.boolean()
});

export const StreamResponseSchema = z.looseObject({
	sources: z.array(StreamSourceSchema),
	subtitles: z.array(SubtitleTrackSchema),
	skipIntro: z.tuple([z.number(), z.number()]).nullable(),
	skipOutro: z.tuple([z.number(), z.number()]).nullable()
});

export type StreamSource = z.infer<typeof StreamSourceSchema>;
export type SubtitleTrack = z.infer<typeof SubtitleTrackSchema>;
export type StreamResponse = z.infer<typeof StreamResponseSchema>;
