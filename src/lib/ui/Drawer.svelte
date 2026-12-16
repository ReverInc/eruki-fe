<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import {
		CalendarBlankIcon,
		ClockCounterClockwiseIcon,
		GearSixIcon,
		HouseIcon,
		ShuffleIcon,
		TrendUpIcon,
		UserIcon
	} from 'phosphor-svelte';
	import { openSettingsModal } from '#lib/features/settings/settings-state.svelte.ts';
	import { randomWatchHref } from '#lib/features/browse/random.ts';
	import VersionChip from './VersionChip.svelte';
	import { addToast } from './toasts.svelte';

	let { open, onclose }: { open: boolean; onclose: () => void } = $props();

	let panel: HTMLElement | undefined = $state();
	let previouslyFocused: HTMLElement | null = null;
	let randomInFlight = $state(false);

	const navItems = [
		{ href: '/', label: 'Home', icon: HouseIcon },
		{ href: '/seasonal', label: 'Seasonal', icon: TrendUpIcon },
		{ href: '/schedule', label: 'Schedule', icon: CalendarBlankIcon },
		{ href: '/history', label: 'History', icon: ClockCounterClockwiseIcon }
	];

	function isActive(href: string): boolean {
		return page.url.pathname === href;
	}

	/**
	 * The active row carries three cues, not one: accent text, an accent wash,
	 * and a left accent bar. Two of the three survive a colour-vision difference
	 * or a dimmed screen, which one alone does not.
	 */
	const rowBase =
		'relative flex h-11 w-full items-center gap-3 rounded-[var(--radius-md)] px-3 text-left text-sm transition-colors duration-[var(--transition-fast)]';
	const rowIdle = `${rowBase} text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)]`;

	function itemClass(active: boolean): string {
		return active
			? `${rowBase} bg-[var(--color-accent-10)] text-[var(--color-accent)] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-full before:bg-[var(--color-accent)] before:content-['']`
			: rowIdle;
	}

	function handleSettings(): void {
		openSettingsModal();
		onclose();
	}

	async function handleRandom(): Promise<void> {
		if (randomInFlight) return;
		randomInFlight = true;
		try {
			const href = await randomWatchHref(window.fetch);
			if (!href) {
				addToast('Random pick failed, try again', 'error');
				return;
			}
			onclose();
			goto(href);
		} catch {
			addToast('Random pick failed, try again', 'error');
		} finally {
			randomInFlight = false;
		}
	}

	function handleKeydown(event: KeyboardEvent): void {
		if (!open) return;
		if (event.key === 'Escape') {
			onclose();
			return;
		}
		if (event.key !== 'Tab' || !panel) return;

		// Keep Tab inside the panel. Without this the focus order walks straight
		// out into the page behind the scrim, which is still there but inert.
		const focusables = panel.querySelectorAll<HTMLElement>(
			'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
		);
		if (focusables.length === 0) return;
		const first = focusables[0];
		const last = focusables[focusables.length - 1];
		const active = document.activeElement;

		if (event.shiftKey && (active === first || active === panel)) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && active === last) {
			event.preventDefault();
			first.focus();
		}
	}

	$effect(() => {
		if (open) {
			previouslyFocused = document.activeElement as HTMLElement | null;
			panel?.focus();
		} else {
			previouslyFocused?.focus();
		}
	});
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<button type="button" class="fixed inset-0 z-50 bg-black/50" aria-label="Close menu" onclick={onclose}
	></button>
	<nav
		bind:this={panel}
		tabindex="-1"
		class="fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col bg-[var(--color-bg-base)] p-3"
		style="border-right: var(--border-hairline);"
		aria-label="Main navigation"
	>
		<ul class="flex flex-col gap-1">
			{#each navItems as item (item.href)}
				<li>
					<a
						href={item.href}
						class={itemClass(isActive(item.href))}
						aria-current={isActive(item.href) ? 'page' : undefined}
						onclick={onclose}
					>
						<item.icon size={18} />
						{item.label}
					</a>
				</li>
			{/each}
			<li>
				<!-- Mirrors the top bar's shuffle, which is desktop-only: at 360px the
				     bar cannot carry five controls, so the drawer owns Random on mobile. -->
				<button
					type="button"
					class="{rowIdle} disabled:opacity-50"
					disabled={randomInFlight}
					onclick={handleRandom}
				>
					<ShuffleIcon size={18} />
					Random anime
				</button>
			</li>
		</ul>

		<div class="my-3" style="border-top: var(--border-hairline);"></div>

		<ul class="flex flex-col gap-1">
			<li>
				<a
					href="/profile"
					class={itemClass(isActive('/profile'))}
					aria-current={isActive('/profile') ? 'page' : undefined}
					onclick={onclose}
				>
					<UserIcon size={18} />
					Profile
				</a>
			</li>
			<li>
				<button type="button" class={rowIdle} onclick={handleSettings}>
					<GearSixIcon size={18} />
					Settings
				</button>
			</li>
		</ul>

		<div class="mt-auto flex items-center justify-between pt-3">
			<span class="text-xs text-[var(--color-text-muted)]">Eruki</span>
			<VersionChip />
		</div>
	</nav>
{/if}
