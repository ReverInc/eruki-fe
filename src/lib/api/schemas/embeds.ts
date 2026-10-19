import { z } from 'zod';

/**
 * `/api/embeds` returns third-party iframe URLs and nothing else - this backend
 * never proxies, hosts or touches a video stream. Everything about playback
 * happens inside the provider's page.
 */
export const EmbedServerSchema = z.looseObject({
	id: z.string(),
	/** Human badge, e.g. "Primary" or "No ads"; null means no badge. */
	label: z.string().nullable(),
	order: z.number(),
	/** Put in an iframe src unchanged. */
	url: z.string(),
	/**
	 * Origin to check postMessage events against. `null` means the posting
	 * origin is unknown, so nothing from that provider can be verified.
	 */
	origin: z.string().nullable(),
	capabilities: z.looseObject({
		resume: z.boolean(),
		progressEvents: z.boolean(),
		dub: z.boolean(),
		/**
		 * Plays inside a sandboxed iframe. `false` (megaplay) means mount it
		 * unsandboxed. Backends before 2.1.0 omit it, so missing means sandboxed.
		 */
		sandbox: z.boolean().default(true)
	})
});

/**
 * Already sorted by `order`. Can legitimately be shorter than the full registry
 * - MAL-keyed providers drop out when the id lookup misses, and providers
 * without dub support drop out for `category=dub`. An absent server is not an
 * error; an empty list is a real state the UI has to show.
 */
export const EmbedsResponseSchema = z.looseObject({
	servers: z.array(EmbedServerSchema)
});

export const SkipIntervalSchema = z.looseObject({
	startTime: z.number(),
	endTime: z.number()
});

/**
 * An all-null body is a normal, successful answer: AniSkip simply has no
 * crowd-sourced timings for that episode. Do not retry, do not show an error.
 */
export const SkipTimesSchema = z.looseObject({
	op: SkipIntervalSchema.nullable(),
	ed: SkipIntervalSchema.nullable(),
	recap: SkipIntervalSchema.nullable(),
	episodeLength: z.number().nullable()
});

export const ReportReceivedSchema = z.looseObject({ received: z.boolean() });

export type EmbedServer = z.infer<typeof EmbedServerSchema>;
export type EmbedsResponse = z.infer<typeof EmbedsResponseSchema>;
export type SkipInterval = z.infer<typeof SkipIntervalSchema>;
export type SkipTimes = z.infer<typeof SkipTimesSchema>;
