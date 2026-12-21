<script lang="ts">
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';
	import { fade } from 'svelte/transition';
	import { XIcon } from 'phosphor-svelte';
	import { buttonVariants } from '#lib/components/ui/button/index.ts';
	import { easeInOut, motionMs } from './motion.ts';
	import { dismissToast, holdToast, releaseToast, setToastsHidden, toasts, type Toast } from './toasts.svelte';

	const edge: Record<string, string> = {
		info: 'before:bg-accent',
		error: 'before:bg-danger',
		success: 'before:bg-live'
	};

	// Both regions stay in the page even when empty: a live region added together with its
	// text is often not read. Errors interrupt; everything else waits its turn.
	const regions = $derived([
		{ role: 'status', live: 'polite', items: toasts.filter((t) => t.type !== 'error') },
		{ role: 'alert', live: 'assertive', items: toasts.filter((t) => t.type === 'error') }
	] as const);

	onMount(() => setToastsHidden(document.hidden));

	function act(toast: Toast): void {
		toast.action?.run();
		dismissToast(toast.id);
	}

	function focusOut(event: FocusEvent, id: number): void {
		const toast = event.currentTarget as HTMLElement;
		if (!toast.contains(event.relatedTarget as Node | null)) releaseToast(id, 'focus');
	}
</script>

<svelte:document onvisibilitychange={() => setToastsHidden(document.hidden)} />

<!-- Above the tab bar on phones. -->
<div
	class="pointer-events-none fixed inset-x-3 bottom-[calc(76px+env(safe-area-inset-bottom))] z-toast flex flex-col md:inset-x-auto md:right-6 md:bottom-6"
>
	{#each regions as region (region.role)}
		<div class="region flex flex-col items-end gap-2" role={region.role} aria-live={region.live}>
			{#each region.items as toast (toast.id)}
				<!-- svelte-ignore a11y_no_static_element_interactions -- hover only pauses the clock; focus pauses it too -->
				<div
					class={[
						'toast pointer-events-auto relative flex w-full max-w-toast items-center gap-3 overflow-hidden rounded-md bg-surface-2 py-3 pr-2 pl-4 text-small shadow-float before:absolute before:inset-y-0 before:left-0 before:w-[3px]',
						edge[toast.type]
					]}
					animate:flip={{ duration: motionMs('base'), easing: easeInOut }}
					out:fade={{ duration: motionMs('fast') }}
					onpointerenter={() => holdToast(toast.id, 'pointer')}
					onpointerleave={() => releaseToast(toast.id, 'pointer')}
					onfocusin={() => holdToast(toast.id, 'focus')}
					onfocusout={(event) => focusOut(event, toast.id)}
				>
					<p class="flex-1 py-1">{toast.message}</p>
					{#if toast.action}
						<button type="button" class={buttonVariants({ variant: 'ghost', size: 'sm' })} onclick={() => act(toast)}
							>{toast.action.label}</button
						>
					{/if}
					<button
						type="button"
						class="grid size-8 shrink-0 pointer-coarse:size-11 place-items-center rounded-full text-ink-3 hover:bg-fill hover:text-ink"
						aria-label="Dismiss"
						onclick={() => dismissToast(toast.id)}
					>
						<XIcon aria-hidden="true" />
					</button>
				</div>
			{/each}
		</div>
	{/each}
</div>

<style>
	.toast {
		animation: toast-in var(--duration-base) var(--ease-out);
	}
	@keyframes toast-in {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
	}
	/* The regions sit one above the other; space them only when both hold a toast. */
	.region:not(:empty) + .region:not(:empty) {
		margin-top: var(--spacing-item);
	}
</style>
