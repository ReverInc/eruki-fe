<script lang="ts">
	import { CaretLeftIcon, CaretRightIcon, FilmStripIcon, KeyboardIcon } from 'phosphor-svelte';
	import { getPref, setPref } from './prefs';

	let {
		prevEp,
		nextEp,
		onNavigate,
		onToggle,
		onTheater
	}: {
		prevEp: number | null;
		nextEp: number | null;
		onNavigate: (ep: number) => void;
		onToggle: (key: 'autoplay' | 'autoskip' | 'autonext', on: boolean) => void;
		onTheater: () => void;
	} = $props();

	let autoplay = $state(getPref('pref:autoplay', 'on') !== 'off');
	let autoskip = $state(getPref('pref:autoskip', 'off') === 'on');
	let autonext = $state(getPref('pref:autonext', 'off') === 'on');
	let shortcutsOpen = $state(false);

	$effect(() => onToggle('autoplay', autoplay));
	$effect(() => onToggle('autoskip', autoskip));
	$effect(() => onToggle('autonext', autonext));

	function toggle(key: 'autoplay' | 'autoskip' | 'autonext'): void {
		if (key === 'autoplay') {
			autoplay = !autoplay;
			setPref('pref:autoplay', autoplay ? 'on' : 'off');
		} else if (key === 'autoskip') {
			autoskip = !autoskip;
			setPref('pref:autoskip', autoskip ? 'on' : 'off');
		} else {
			autonext = !autonext;
			setPref('pref:autonext', autonext ? 'on' : 'off');
		}
	}

	function chipClass(on: boolean): string {
		const base = 'rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-semibold transition';
		return on
			? `${base} bg-[var(--color-accent-10)] text-[var(--color-accent)]`
			: `${base} bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)]`;
	}

	function handleKeydown(event: KeyboardEvent): void {
		if (shortcutsOpen && event.key === 'Escape') shortcutsOpen = false;
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="flex flex-wrap items-center gap-2">
	<button type="button" class={chipClass(autoplay)} aria-pressed={autoplay} onclick={() => toggle('autoplay')}>
		Autoplay
	</button>
	<button type="button" class={chipClass(autoskip)} aria-pressed={autoskip} onclick={() => toggle('autoskip')}>
		Auto skip
	</button>
	<button type="button" class={chipClass(autonext)} aria-pressed={autonext} onclick={() => toggle('autonext')}>
		Auto next
	</button>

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
					<li>Space &middot; play / pause</li>
					<li>&larr; / &rarr; &middot; 5s</li>
					<li>Shift + &larr; / &rarr; &middot; 30s</li>
					<li>&uarr; / &darr; &middot; volume</li>
					<li>M &middot; mute</li>
					<li>F &middot; fullscreen</li>
					<li>T &middot; theater</li>
				</ul>
			</div>
		{/if}
	</div>

	<button
		type="button"
		class="flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2.5 py-1 text-xs text-[var(--color-text-secondary)]"
		onclick={onTheater}
	>
		<FilmStripIcon size={14} />
		Theater
	</button>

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
