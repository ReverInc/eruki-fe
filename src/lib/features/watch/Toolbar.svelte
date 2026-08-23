<script lang="ts">
	import { CaretLeftIcon, CaretRightIcon, KeyboardIcon } from 'phosphor-svelte';

	/**
	 * Autoplay, auto-skip and auto-next are gone: all three needed control over
	 * a `<video>` element that now lives inside the provider's iframe, on their
	 * origin. Leaving inert toggles on screen would claim a capability that
	 * cannot exist under the embed model.
	 */
	let {
		prevEp,
		nextEp,
		onNavigate
	}: {
		prevEp: number | null;
		nextEp: number | null;
		onNavigate: (ep: number) => void;
	} = $props();

	let shortcutsOpen = $state(false);

	function handleKeydown(event: KeyboardEvent): void {
		if (shortcutsOpen && event.key === 'Escape') shortcutsOpen = false;
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="flex flex-wrap items-center gap-2">
	<div class="relative">
		<button
			type="button"
			class="flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2.5 py-1 text-xs text-[var(--color-text-secondary)]"
			aria-expanded={shortcutsOpen}
			onclick={() => (shortcutsOpen = !shortcutsOpen)}
		>
			<KeyboardIcon size={14} />
			Shortcuts
		</button>
		{#if shortcutsOpen}
			<button
				type="button"
				class="fixed inset-0 z-40 cursor-default"
				aria-label="Close shortcuts"
				onclick={() => (shortcutsOpen = false)}
			></button>
			<div
				class="absolute left-0 top-[calc(100%+6px)] z-50 w-64 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-3 text-xs text-[var(--color-text-secondary)] shadow-[var(--shadow-card)]"
				style="border: var(--border-hairline);"
			>
				<ul class="flex flex-col gap-1.5">
					<!-- Only the two that act on our own container survive; the rest
					     belonged to a video element we no longer own. -->
					<li>F &middot; fullscreen</li>
					<li>T &middot; theater</li>
					<li class="pt-1 text-[var(--color-text-muted)]">
						Playback controls belong to the selected server.
					</li>
				</ul>
			</div>
		{/if}
	</div>

	<div class="ml-auto flex items-center gap-2">
		<button
			type="button"
			class="flex items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2.5 py-1 text-xs text-[var(--color-text-secondary)] disabled:opacity-40"
			disabled={prevEp === null}
			onclick={() => prevEp !== null && onNavigate(prevEp)}
		>
			<CaretLeftIcon size={12} />
			Ep {prevEp}
		</button>
		<button
			type="button"
			class="flex items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2.5 py-1 text-xs text-[var(--color-text-secondary)] disabled:opacity-40"
			disabled={nextEp === null}
			onclick={() => nextEp !== null && onNavigate(nextEp)}
		>
			Ep {nextEp}
			<CaretRightIcon size={12} />
		</button>
	</div>
</div>
