<script lang="ts">
	import { onDestroy } from 'svelte';
	import { XIcon } from 'phosphor-svelte';
	import { isTrustedOrigin, parsePlayerMessage } from './messages';
	import { ProgressWriter } from './progress-writer';
	import { playerShortcut } from './shortcuts';
	import { recordProgress } from '#lib/features/history/history-service.ts';
	import type { EmbedServer } from '#lib/api/schemas/embeds.ts';

	/**
	 * The video element lives inside the provider's iframe, on their origin. We
	 * have no DOM access to it: no play/pause, no seek, no volume, no quality,
	 * no subtitle control. This component's whole job is to mount the right
	 * iframe, listen for whatever the provider chooses to post back, and be
	 * honest about which of those things are not happening.
	 */
	let {
		servers,
		selectedIndex,
		loading = false,
		unavailable = null,
		animeId,
		episodeNumber,
		category,
		title,
		coverImage,
		startAt = 0,
		embedFailed = $bindable(false),
		isFullscreen = $bindable(false),
		theaterMode = $bindable(false),
		onended,
		onnext,
		onprevious
	}: {
		servers: EmbedServer[];
		selectedIndex: number;
		loading?: boolean;
		/** Replaces the frame with a message, e.g. an episode that hasn't aired. */
		unavailable?: { title: string; body: string } | null;
		animeId: number;
		episodeNumber: number;
		category: 'sub' | 'dub';
		title: string;
		coverImage: string | null;
		startAt?: number;
		embedFailed?: boolean;
		isFullscreen?: boolean;
		theaterMode?: boolean;
		/** The provider said the episode finished. Fires once per episode and server. */
		onended?: () => void;
		/** Shift+N and Shift+P; left out when there is no such episode. */
		onnext?: () => void;
		onprevious?: () => void;
	} = $props();

	let containerEl: HTMLDivElement | undefined = $state();
	let endedFired = false;

	const selected = $derived(servers[selectedIndex] ?? servers[0] ?? null);

	const writer = new ProgressWriter({
		write: ({ currentTime, duration, completed }) => {
			recordProgress({
				animeId,
				episodeNumber,
				progressSec: currentTime,
				durationSec: duration,
				completed,
				category,
				watchedAt: new Date().toISOString(),
				title,
				coverImage
			});
		}
	});

	// A new episode, category or server must never inherit the previous
	// position, and the outgoing one gets a final write on the way out.
	let lastKey = '';
	$effect(() => {
		const key = `${animeId}:${episodeNumber}:${category}:${selected?.id ?? ''}`;
		if (key === lastKey) return;
		if (lastKey !== '') writer.flush();
		lastKey = key;
		writer.reset();
		embedFailed = false;
		endedFired = false;
	});

	function handleMessage(event: MessageEvent): void {
		if (!isTrustedOrigin(event.origin, selected)) return;
		const parsed = parsePlayerMessage(event.data);
		if (!parsed) return;
		if (parsed.kind === 'error') {
			embedFailed = true;
			return;
		}
		writer.record(parsed);
		if (parsed.kind === 'ended' && !endedFired) {
			endedFired = true;
			onended?.();
		}
	}

	export async function toggleFullscreen(): Promise<void> {
		if (!containerEl) return;
		if (document.fullscreenElement) await document.exitFullscreen();
		else await containerEl.requestFullscreen();
	}

	function handleFullscreenChange(): void {
		isFullscreen = document.fullscreenElement === containerEl;
	}

	// Theater mode covers the page, so it behaves like a modal dialog: the page
	// outside the player is inert, focus moves into the player, and leaving
	// hands focus back to the control that opened it.
	let theaterOpener: HTMLElement | null = null;
	let inertPage: HTMLElement[] = [];

	export function toggleTheater(opener?: HTMLElement): void {
		if (!containerEl) return;
		theaterMode = !theaterMode;
		document.body.dataset.theater = theaterMode ? 'true' : 'false';
		if (theaterMode) enterTheater(containerEl, opener);
		else leaveTheater(containerEl);
	}

	function enterTheater(player: HTMLElement, opener?: HTMLElement): void {
		const active = document.activeElement;
		theaterOpener = opener ?? (active instanceof HTMLElement && active !== document.body ? active : null);
		// Before the inert pass, which would otherwise take focus off the Theater button and drop it on <body>.
		player.focus({ preventScroll: true });
		// The siblings of the player and of each ancestor, up to <body>. Live
		// regions stay live so toasts are still announced.
		for (let el: HTMLElement = player; el.parentElement && el !== document.body; el = el.parentElement) {
			for (const sibling of el.parentElement.children) {
				if (sibling === el || !(sibling instanceof HTMLElement) || sibling.inert) continue;
				if (sibling.matches('[aria-live], [role="status"], [role="alert"]')) continue;
				sibling.inert = true;
				inertPage.push(sibling);
			}
		}
	}

	function restorePage(): void {
		for (const el of inertPage) el.inert = false;
		inertPage = [];
	}

	function leaveTheater(player: HTMLElement): void {
		restorePage();
		// The opener can be gone or hidden by now (the Theater button is hidden below lg).
		const back = theaterOpener?.isConnected && theaterOpener.getClientRects().length > 0 ? theaterOpener : player;
		theaterOpener = null;
		back.focus();
	}

	// Only the shortcuts that act on our own container survive the embed model.
	function handleKeydown(e: KeyboardEvent): void {
		const target = e.target;
		if (
			target instanceof HTMLInputElement ||
			target instanceof HTMLSelectElement ||
			target instanceof HTMLTextAreaElement
		) {
			return;
		}
		const shortcut = playerShortcut(e);
		if (shortcut === 'fullscreen') toggleFullscreen();
		else if (shortcut === 'theater') toggleTheater();
		else if (shortcut === 'next') onnext?.();
		else if (shortcut === 'previous') onprevious?.();
	}

	function handleWindowKeydown(e: KeyboardEvent): void {
		// On the window, not the container: a click on the dimmed page behind
		// the player takes focus off it, and Escape should still leave.
		if (e.key === 'Escape' && theaterMode) toggleTheater();
	}

	onDestroy(() => {
		writer.flush();
		if (theaterMode && typeof document !== 'undefined') {
			document.body.dataset.theater = 'false';
			restorePage();
		}
	});
</script>

<svelte:window onmessage={handleMessage} onkeydown={handleWindowKeydown} />
<svelte:document onfullscreenchange={handleFullscreenChange} />

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -- the container is focusable so f/t reach it; the video itself is inside a cross-origin iframe and exposes no controls to us -->
<div
	bind:this={containerEl}
	class={[
		'player select-none outline-none focus-visible:ring-2 focus-visible:ring-accent',
		theaterMode && 'is-theater',
		isFullscreen && 'is-fullscreen'
	]}
	role="region"
	aria-label="Video player, episode {episodeNumber}"
	tabindex="0"
	onkeydown={handleKeydown}
>
	{#if unavailable}
		<div class="player-note">
			<p class="font-display text-heading text-ink">{unavailable.title}</p>
			<p class="text-small text-ink-2">{unavailable.body}</p>
		</div>
	{:else if loading}
		<div class="player-note" aria-busy="true">
			<span class="player-spinner" aria-hidden="true"></span>
			<p class="text-small text-ink-2">Finding servers…</p>
		</div>
	{:else if servers.length === 0}
		<div class="player-note">
			<p class="font-display text-heading text-ink">
				{category === 'dub' ? 'No dub for this episode' : 'No servers have this episode'}
			</p>
			<p class="text-small text-ink-2">
				{category === 'dub'
					? 'Switch back to Sub to keep watching.'
					: 'None of the providers has it right now. Try again later.'}
			</p>
		</div>
	{:else if selected}
		{#key selected.url}
			<!--
				sandbox is deliberately narrow. `allow-scripts` is required for any
				player to run; `allow-same-origin` keeps the frame on the PROVIDER's
				origin so their cookies and storage still work - it does not grant
				access to ours, because the frame is cross-origin to begin with.

				Everything else is withheld on purpose:
				  no allow-popups          -> window.open and target=_blank are inert,
				                              which is what stopped vidnest opening ads
				  no allow-top-navigation  -> the provider cannot navigate our page
				  no allow-modals          -> no alert/confirm from a third party
				  no allow-downloads       -> no drive-by downloads
				A provider losing a convenience that depends on one of these is an
				accepted trade; a provider redirecting the viewer is not.

				The one exception is a server whose `capabilities.sandbox` is false.
				megaplay blocks any sandboxed frame: a sandboxed frame cannot assign
				`document.domain` whatever its flags, and megaplay treats that throw as
				a sandbox and shows "Opss! Sandboxed our player is not allowed". That
				server is mounted without a sandbox attribute.

				referrerpolicy is NOT a hardening knob here - do not set it back to
				"no-referrer". megaplay requires a Referer to resolve sources: with
				"no-referrer" it never issues /stream/getSources at all and renders its
				"we can't find the file you are looking for" page, which reads as a
				dead provider rather than as a header we withheld. Verified on the
				deployed site by flipping only this attribute.

				"strict-origin-when-cross-origin" sends the ORIGIN only
				(https://eruki.walver.dev) to a cross-origin provider, never the
				/watch/<id>/<ep> path, so what the viewer is watching still does not
				leak. It is stated explicitly rather than left to the browser default
				so the choice is visible at the call site.
			-->
			<iframe
				src={selected.url}
				title={`${title} episode ${episodeNumber}`}
				class="absolute inset-0 size-full border-0"
				sandbox={selected.capabilities.sandbox ? 'allow-scripts allow-same-origin' : undefined}
				allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
				referrerpolicy="strict-origin-when-cross-origin"
			></iframe>
		{/key}
	{/if}

	{#if theaterMode}
		<button
			type="button"
			class="absolute top-3 right-3 z-raised grid size-11 place-items-center rounded-full bg-scrim text-ink transition-colors duration-(--duration-fast) hover:bg-canvas"
			aria-label="Exit theater mode"
			onclick={() => toggleTheater()}
		>
			<XIcon class="size-5" aria-hidden="true" />
		</button>
	{/if}
</div>
