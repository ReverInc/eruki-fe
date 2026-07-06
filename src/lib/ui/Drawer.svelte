<script lang="ts">
	import { page } from '$app/state';
	import { CalendarBlankIcon, ClockCounterClockwiseIcon, GearSixIcon, HouseIcon, TrendUpIcon } from 'phosphor-svelte';
	import { openSettingsModal } from '$lib/features/settings/settings-state.svelte';

	let { open, onclose }: { open: boolean; onclose: () => void } = $props();

	let panel: HTMLElement | undefined = $state();
	let previouslyFocused: HTMLElement | null = null;

	const navItems = [
		{ href: '/', label: 'Home', icon: HouseIcon },
		{ href: '/trending', label: 'Trending', icon: TrendUpIcon },
		{ href: '/schedule', label: 'Schedule', icon: CalendarBlankIcon },
		{ href: '/history', label: 'History', icon: ClockCounterClockwiseIcon }
	];

	function isActive(href: string): boolean {
		return page.url.pathname === href;
	}

	function itemClass(active: boolean): string {
		const base = 'flex h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm';
		return active
			? `${base} text-[var(--color-accent)] bg-[var(--color-accent-10)]`
			: `${base} text-[var(--color-text-primary)]`;
	}

	function handleSettings(): void {
		openSettingsModal();
		onclose();
	}

	function handleKeydown(event: KeyboardEvent): void {
		if (open && event.key === 'Escape') {
			onclose();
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
		</ul>

		<div class="my-3" style="border-top: var(--border-hairline);"></div>

		<ul class="flex flex-col gap-1">
			<li>
				<button
					type="button"
					class="flex h-11 w-full items-center gap-3 rounded-[var(--radius-md)] px-3 text-left text-sm text-[var(--color-text-primary)]"
					onclick={handleSettings}
				>
					<GearSixIcon size={18} />
					Settings
				</button>
			</li>
			<li>
				<a
					href="/profile"
					class="flex h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm text-[var(--color-text-primary)]"
					onclick={onclose}
				>
					Profile
				</a>
			</li>
		</ul>

		<div class="mt-auto pt-3">
			<span
				class="inline-block rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2 py-1 font-mono text-xs text-[var(--color-text-muted)]"
			>
				v{__APP_VERSION__}
			</span>
		</div>
	</nav>
{/if}
