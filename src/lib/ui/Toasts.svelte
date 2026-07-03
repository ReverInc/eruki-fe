<script lang="ts">
	import { dismissToast, toasts } from './toasts.svelte';

	const edgeColor: Record<string, string> = {
		info: 'var(--color-accent)',
		error: 'var(--color-status-dropped)',
		success: 'var(--color-status-airing)'
	};
</script>

<div class="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2">
	{#each toasts as toast (toast.id)}
		<button
			type="button"
			class="pointer-events-auto max-w-sm rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] px-4 py-3 text-left text-sm text-[var(--color-text-primary)] shadow-[var(--shadow-card)]"
			style="border: var(--border-hairline); border-left: 3px solid {edgeColor[toast.type]};"
			onclick={() => dismissToast(toast.id)}
		>
			{toast.message}
		</button>
	{/each}
</div>
