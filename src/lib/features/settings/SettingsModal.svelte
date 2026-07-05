<script lang="ts">
	import { getPref, setPref } from '$lib/features/watch/prefs';
	import { settingsOpen } from './settings-state.svelte';

	let autoplay = $state(false);
	let autoskip = $state(false);
	let autonext = $state(false);
	let spoilers = $state(false);
	let category = $state('sub');
	let quality = $state('auto');
	let epview = $state('auto');

	let panel: HTMLElement | undefined = $state();
	let previouslyFocused: HTMLElement | null = null;

	const selectClass =
		'rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2 py-1.5 text-[13px] text-[var(--color-text-primary)]';

	function loadPrefs(): void {
		autoplay = getPref('pref:autoplay', 'on') !== 'off';
		autoskip = getPref('pref:autoskip', 'off') === 'on';
		autonext = getPref('pref:autonext', 'off') === 'on';
		spoilers = getPref('pref:spoilers', 'on') === 'on';
		category = getPref('pref:category', 'sub');
		quality = getPref('pref:quality', 'auto');
		epview = getPref('pref:epview', 'auto');
	}

	function close(): void {
		settingsOpen.value = false;
	}

	function toggleAutoplay(): void {
		autoplay = !autoplay;
		setPref('pref:autoplay', autoplay ? 'on' : 'off');
	}

	function toggleAutoskip(): void {
		autoskip = !autoskip;
		setPref('pref:autoskip', autoskip ? 'on' : 'off');
	}

	function toggleAutonext(): void {
		autonext = !autonext;
		setPref('pref:autonext', autonext ? 'on' : 'off');
	}

	function toggleSpoilers(): void {
		spoilers = !spoilers;
		setPref('pref:spoilers', spoilers ? 'on' : 'off');
	}

	function handleCategory(event: Event): void {
		category = (event.currentTarget as HTMLSelectElement).value;
		setPref('pref:category', category);
	}

	function handleQuality(event: Event): void {
		quality = (event.currentTarget as HTMLSelectElement).value;
		setPref('pref:quality', quality);
	}

	function handleEpview(event: Event): void {
		epview = (event.currentTarget as HTMLSelectElement).value;
		setPref('pref:epview', epview);
	}

	function handleKeydown(event: KeyboardEvent): void {
		if (settingsOpen.value && event.key === 'Escape') {
			close();
		}
	}

	function knobStyle(on: boolean): string {
		return `left: ${on ? '22px' : '2px'};`;
	}

	function trackStyle(on: boolean): string {
		return `background: ${on ? 'var(--color-accent)' : 'var(--color-bg-elevated)'}; border: var(--border-strong);`;
	}

	function knobColor(on: boolean): string {
		return on ? 'var(--color-on-accent)' : 'var(--color-text-secondary)';
	}

	$effect(() => {
		if (settingsOpen.value) {
			previouslyFocused = document.activeElement as HTMLElement | null;
			loadPrefs();
			panel?.focus();
		} else {
			previouslyFocused?.focus();
		}
	});
</script>

<svelte:window onkeydown={handleKeydown} />

{#if settingsOpen.value}
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -- backdrop close is a mouse-only affordance; keyboard users close via Esc (handled above) -->
	<div
		class="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
		onclick={(e) => { if (e.target === e.currentTarget) close(); }}
	>
		<div
			bind:this={panel}
			tabindex="-1"
			role="dialog"
			aria-modal="true"
			aria-label="Settings"
			class="flex max-h-[85vh] w-full max-w-lg flex-col overflow-y-auto rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-5"
			style="border: var(--border-hairline); box-shadow: var(--shadow-card);"
		>
			<h2 class="text-lg font-bold text-[var(--color-text-primary)]">Settings</h2>

			<p class="mt-4 text-xs font-bold uppercase tracking-wide text-[var(--color-text-muted)]">Playback</p>
			<div class="mt-2 flex flex-col gap-3">
				<div class="flex items-center justify-between gap-4">
					<div class="flex flex-col">
						<span class="text-sm font-semibold text-[var(--color-text-primary)]">Autoplay</span>
						<span class="text-xs text-[var(--color-text-muted)]">Start playback automatically when an episode loads</span>
					</div>
					<button
						type="button"
						role="switch"
						aria-checked={autoplay}
						aria-label="Autoplay"
						onclick={toggleAutoplay}
						class="relative h-6 w-11 shrink-0 rounded-full transition"
						style={trackStyle(autoplay)}
					>
						<span
							class="absolute top-0.5 h-5 w-5 rounded-full transition-all"
							style={`${knobStyle(autoplay)} background: ${knobColor(autoplay)};`}
						></span>
					</button>
				</div>

				<div class="flex items-center justify-between gap-4">
					<div class="flex flex-col">
						<span class="text-sm font-semibold text-[var(--color-text-primary)]">Auto skip intro and outro</span>
						<span class="text-xs text-[var(--color-text-muted)]">Skip opening and ending segments without asking</span>
					</div>
					<button
						type="button"
						role="switch"
						aria-checked={autoskip}
						aria-label="Auto skip intro and outro"
						onclick={toggleAutoskip}
						class="relative h-6 w-11 shrink-0 rounded-full transition"
						style={trackStyle(autoskip)}
					>
						<span
							class="absolute top-0.5 h-5 w-5 rounded-full transition-all"
							style={`${knobStyle(autoskip)} background: ${knobColor(autoskip)};`}
						></span>
					</button>
				</div>

				<div class="flex items-center justify-between gap-4">
					<div class="flex flex-col">
						<span class="text-sm font-semibold text-[var(--color-text-primary)]">Auto next episode</span>
						<span class="text-xs text-[var(--color-text-muted)]">Load the next episode automatically when one ends</span>
					</div>
					<button
						type="button"
						role="switch"
						aria-checked={autonext}
						aria-label="Auto next episode"
						onclick={toggleAutonext}
						class="relative h-6 w-11 shrink-0 rounded-full transition"
						style={trackStyle(autonext)}
					>
						<span
							class="absolute top-0.5 h-5 w-5 rounded-full transition-all"
							style={`${knobStyle(autonext)} background: ${knobColor(autonext)};`}
						></span>
					</button>
				</div>

				<div class="flex items-center justify-between gap-4">
					<div class="flex flex-col">
						<span class="text-sm font-semibold text-[var(--color-text-primary)]">Default audio</span>
						<span class="text-xs text-[var(--color-text-muted)]">Preferred track when an episode has both</span>
					</div>
					<select class={selectClass} style="border: var(--border-strong);" value={category} onchange={handleCategory}>
						<option value="sub">Sub</option>
						<option value="dub">Dub</option>
					</select>
				</div>

				<div class="flex items-center justify-between gap-4">
					<div class="flex flex-col">
						<span class="text-sm font-semibold text-[var(--color-text-primary)]">Preferred quality</span>
						<span class="text-xs text-[var(--color-text-muted)]">Video resolution used when available</span>
					</div>
					<select class={selectClass} style="border: var(--border-strong);" value={quality} onchange={handleQuality}>
						<option value="auto">Auto</option>
						<option value="1080p">1080p</option>
						<option value="720p">720p</option>
						<option value="480p">480p</option>
					</select>
				</div>
			</div>

			<p class="mt-5 text-xs font-bold uppercase tracking-wide text-[var(--color-text-muted)]">App</p>
			<div class="mt-2 flex flex-col gap-3">
				<div class="flex items-center justify-between gap-4">
					<div class="flex flex-col">
						<span class="text-sm font-semibold text-[var(--color-text-primary)]">Hide spoilers</span>
						<span class="text-xs text-[var(--color-text-muted)]">Blur episode thumbnails and titles ahead of your progress</span>
					</div>
					<button
						type="button"
						role="switch"
						aria-checked={spoilers}
						aria-label="Hide spoilers"
						onclick={toggleSpoilers}
						class="relative h-6 w-11 shrink-0 rounded-full transition"
						style={trackStyle(spoilers)}
					>
						<span
							class="absolute top-0.5 h-5 w-5 rounded-full transition-all"
							style={`${knobStyle(spoilers)} background: ${knobColor(spoilers)};`}
						></span>
					</button>
				</div>

				<div class="flex items-center justify-between gap-4">
					<div class="flex flex-col">
						<span class="text-sm font-semibold text-[var(--color-text-primary)]">Episode list view</span>
						<span class="text-xs text-[var(--color-text-muted)]">How the episode list displays by default</span>
					</div>
					<select class={selectClass} style="border: var(--border-strong);" value={epview} onchange={handleEpview}>
						<option value="auto">Auto</option>
						<option value="rows">Rows</option>
						<option value="grid">Grid</option>
					</select>
				</div>
			</div>
		</div>
	</div>
{/if}
