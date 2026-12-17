<script lang="ts">
	import { XIcon } from 'phosphor-svelte';
	import { dismissToast, toasts } from './toasts.svelte';

	const edge: Record<string, string> = {
		info: 'before:bg-accent',
		error: 'before:bg-danger',
		success: 'before:bg-live'
	};
</script>

<!-- Above the tab bar on phones; announced politely so errors are not silent for screen readers. -->
<div
	class="pointer-events-none fixed inset-x-3 bottom-[calc(76px+env(safe-area-inset-bottom))] z-toast flex flex-col items-end gap-2 md:inset-x-auto md:right-6 md:bottom-6"
	role="status"
	aria-live="polite"
>
	{#each toasts as toast (toast.id)}
		<div
			class={[
				'toast pointer-events-auto relative flex w-full max-w-toast items-start gap-3 overflow-hidden rounded-md bg-surface-2 py-3 pr-2 pl-4 text-small shadow-float before:absolute before:inset-y-0 before:left-0 before:w-[3px]',
				edge[toast.type]
			]}
		>
			<p class="flex-1 py-1">{toast.message}</p>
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
</style>
