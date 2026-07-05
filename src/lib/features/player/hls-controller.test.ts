import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HlsController, type HlsCtor, type HlsInstance } from './hls-controller';

type Listener = (event: string, data: unknown) => void;

class FakeHls implements HlsInstance {
	static supported = true;
	static Events = {
		MANIFEST_PARSED: 'hlsManifestParsed',
		LEVEL_SWITCHED: 'hlsLevelSwitched',
		ERROR: 'hlsError'
	};
	static isSupported(): boolean {
		return FakeHls.supported;
	}

	loadSource = vi.fn();
	attachMedia = vi.fn();
	destroy = vi.fn();
	currentLevel = -1;
	levels: { height: number }[] = [];
	private listeners = new Map<string, Listener[]>();

	on(event: string, callback: Listener): void {
		const arr = this.listeners.get(event) ?? [];
		arr.push(callback);
		this.listeners.set(event, arr);
	}

	emit(event: string, data: unknown): void {
		for (const cb of this.listeners.get(event) ?? []) cb(event, data);
	}
}

function fakeVideo(): HTMLVideoElement {
	return { src: '' } as unknown as HTMLVideoElement;
}

let lastInstance: FakeHls | null = null;

beforeEach(() => {
	FakeHls.supported = true;
	lastInstance = null;
});

// Tracks the most recently constructed instance so tests can emit() on it -
// FakeHls's own constructor takes no args (config is unused), which is a
// valid implementation of `new (config?: ...) => HlsInstance`.
function makeFakeHlsCtor(): HlsCtor {
	class Tracked extends FakeHls {
		constructor(config?: Record<string, unknown>) {
			super();
			void config;
			lastInstance = this;
		}
	}
	return Tracked as unknown as HlsCtor;
}

describe('HlsController', () => {
	it('uses the hls.js path when supported', () => {
		const Ctor = makeFakeHlsCtor();
		const controller = new HlsController(Ctor);
		const video = fakeVideo();

		controller.attach(video, 'https://example.com/master.m3u8');

		expect(controller.usingNative).toBe(false);
		expect(lastInstance?.loadSource).toHaveBeenCalledWith('https://example.com/master.m3u8');
		expect(lastInstance?.attachMedia).toHaveBeenCalledWith(video);
	});

	it('falls back to native video.src when HlsImpl is null', () => {
		const controller = new HlsController(null);
		const video = fakeVideo();

		controller.attach(video, 'https://example.com/stream.m3u8');

		expect(controller.usingNative).toBe(true);
		expect(video.src).toBe('https://example.com/stream.m3u8');
	});

	it('falls back to native video.src when isSupported() is false', () => {
		FakeHls.supported = false;
		const Ctor = makeFakeHlsCtor();
		const controller = new HlsController(Ctor);
		const video = fakeVideo();

		controller.attach(video, 'https://example.com/stream.m3u8');

		expect(controller.usingNative).toBe(true);
		expect(video.src).toBe('https://example.com/stream.m3u8');
	});

	it('surfaces manifest levels sorted by height desc, preserving original index', () => {
		const Ctor = makeFakeHlsCtor();
		const onManifestParsed = vi.fn();
		const controller = new HlsController(Ctor, { onManifestParsed });
		controller.attach(fakeVideo(), 'src.m3u8');

		lastInstance!.emit(FakeHls.Events.MANIFEST_PARSED, {
			levels: [{ height: 480 }, { height: 1080 }, { height: 720 }]
		});

		expect(onManifestParsed).toHaveBeenCalledWith([
			{ index: 1, height: 1080 },
			{ index: 2, height: 720 },
			{ index: 0, height: 480 }
		]);
	});

	it('surfaces level switches', () => {
		const Ctor = makeFakeHlsCtor();
		const onLevelSwitched = vi.fn();
		const controller = new HlsController(Ctor, { onLevelSwitched });
		controller.attach(fakeVideo(), 'src.m3u8');

		lastInstance!.emit(FakeHls.Events.LEVEL_SWITCHED, { level: 2 });

		expect(onLevelSwitched).toHaveBeenCalledWith(2);
	});

	it('maps setQuality("auto") to currentLevel -1 and numeric levels through', () => {
		const Ctor = makeFakeHlsCtor();
		const controller = new HlsController(Ctor);
		controller.attach(fakeVideo(), 'src.m3u8');

		controller.setQuality(2);
		expect(lastInstance?.currentLevel).toBe(2);

		controller.setQuality('auto');
		expect(lastInstance?.currentLevel).toBe(-1);
	});

	it('setQuality is a no-op when using native playback', () => {
		const controller = new HlsController(null);
		const video = fakeVideo();
		controller.attach(video, 'src.m3u8');

		expect(() => controller.setQuality(2)).not.toThrow();
	});

	it('destroys and notifies onFatalError on a fatal error', () => {
		const Ctor = makeFakeHlsCtor();
		const onFatalError = vi.fn();
		const controller = new HlsController(Ctor, { onFatalError });
		controller.attach(fakeVideo(), 'src.m3u8');
		const instance = lastInstance!;

		instance.emit(FakeHls.Events.ERROR, { fatal: true });

		expect(instance.destroy).toHaveBeenCalledTimes(1);
		expect(onFatalError).toHaveBeenCalledTimes(1);
	});

	it('ignores non-fatal errors', () => {
		const Ctor = makeFakeHlsCtor();
		const onFatalError = vi.fn();
		const controller = new HlsController(Ctor, { onFatalError });
		controller.attach(fakeVideo(), 'src.m3u8');
		const instance = lastInstance!;

		instance.emit(FakeHls.Events.ERROR, { fatal: false });

		expect(instance.destroy).not.toHaveBeenCalled();
		expect(onFatalError).not.toHaveBeenCalled();
	});

	it('destroy is idempotent', () => {
		const Ctor = makeFakeHlsCtor();
		const controller = new HlsController(Ctor);
		controller.attach(fakeVideo(), 'src.m3u8');
		const instance = lastInstance!;

		controller.destroy();
		controller.destroy();

		expect(instance.destroy).toHaveBeenCalledTimes(1);
	});

	it('destroy before any attach does not throw', () => {
		const controller = new HlsController(null);
		expect(() => controller.destroy()).not.toThrow();
	});

	it('re-attaching destroys the previous hls instance', () => {
		const Ctor = makeFakeHlsCtor();
		const controller = new HlsController(Ctor);
		controller.attach(fakeVideo(), 'first.m3u8');
		const firstInstance = lastInstance!;

		controller.attach(fakeVideo(), 'second.m3u8');

		expect(firstInstance.destroy).toHaveBeenCalledTimes(1);
		expect(lastInstance).not.toBe(firstInstance);
	});
});
