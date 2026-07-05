export interface QualityLevel {
	index: number;
	height: number;
}

export interface ControllerCallbacks {
	onManifestParsed?(levels: QualityLevel[]): void;
	onLevelSwitched?(index: number): void;
	onFatalError?(): void;
}

interface HlsLevel {
	height: number;
}

interface HlsErrorData {
	fatal: boolean;
}

interface HlsLevelSwitchedData {
	level: number;
}

interface HlsManifestParsedData {
	levels: HlsLevel[];
}

// Structural shape of the hls.js instance actually used here (loadSource,
// attachMedia, destroy, on, currentLevel, levels) - not the full hls.js API.
export interface HlsInstance {
	loadSource(url: string): void;
	attachMedia(media: HTMLMediaElement): void;
	destroy(): void;
	on(event: string, callback: (event: string, data: unknown) => void): void;
	currentLevel: number;
	levels: HlsLevel[];
}

// Structural shape of the hls.js default export (constructor + static
// isSupported/Events) actually used here.
export interface HlsCtor {
	new (config?: Record<string, unknown>): HlsInstance;
	isSupported(): boolean;
	Events: {
		MANIFEST_PARSED: string;
		LEVEL_SWITCHED: string;
		ERROR: string;
	};
}

/**
 * Framework-free wrapper around hls.js, ported from the legacy
 * VideoPlayer.svelte init/error-retry/level logic. Falls back to native
 * `<video src>` playback (Safari) when hls.js isn't supported or unavailable.
 * Retry-on-fatal-error scheduling is the caller's responsibility - this class
 * only destroys and notifies via `onFatalError`.
 */
export class HlsController {
	private hls: HlsInstance | null = null;
	private native = false;

	constructor(
		private readonly HlsImpl: HlsCtor | null,
		private readonly cb: ControllerCallbacks = {}
	) {}

	attach(video: HTMLVideoElement, src: string): void {
		this.destroy();

		if (this.HlsImpl && this.HlsImpl.isSupported()) {
			this.native = false;
			const Events = this.HlsImpl.Events;
			const hls = new this.HlsImpl({ enableWorker: true });
			this.hls = hls;

			hls.on(Events.MANIFEST_PARSED, (_event, data) => {
				const parsed = data as HlsManifestParsedData;
				const levels = parsed.levels
					.map((level, index) => ({ index, height: level.height }))
					.sort((a, b) => b.height - a.height);
				this.cb.onManifestParsed?.(levels);
			});
			hls.on(Events.LEVEL_SWITCHED, (_event, data) => {
				const switched = data as HlsLevelSwitchedData;
				this.cb.onLevelSwitched?.(switched.level);
			});
			hls.on(Events.ERROR, (_event, data) => {
				const errorData = data as HlsErrorData;
				if (errorData.fatal) {
					this.destroy();
					this.cb.onFatalError?.();
				}
			});

			hls.loadSource(src);
			hls.attachMedia(video);
		} else {
			this.native = true;
			video.src = src;
		}
	}

	setQuality(level: number | 'auto'): void {
		if (!this.hls) return;
		this.hls.currentLevel = level === 'auto' ? -1 : level;
	}

	destroy(): void {
		if (!this.hls) return;
		this.hls.destroy();
		this.hls = null;
	}

	get usingNative(): boolean {
		return this.native;
	}
}
