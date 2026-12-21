<script lang="ts">
	import type { Snippet } from 'svelte';

	/** An empty or failed state: what happened, and what the viewer can do next. */
	let {
		title,
		body,
		action,
		alert = false
	}: { title: string; body?: string; action?: Snippet; alert?: boolean } = $props();
</script>

<!-- Focusable from script, so focus can land here when the last item of a list is removed. -->
<div
	class="flex flex-col items-start gap-3 rounded-lg bg-surface-1 p-5 ring ring-line sm:flex-row sm:items-center sm:p-6"
	role={alert ? 'alert' : undefined}
	tabindex="-1"
>
	<div class="min-w-0">
		<p class="font-semibold text-ink">{title}</p>
		{#if body}<p class="mt-0.5 text-small text-ink-2">{body}</p>{/if}
	</div>
	{#if action}<div class="shrink-0 sm:ml-auto">{@render action()}</div>{/if}
</div>
