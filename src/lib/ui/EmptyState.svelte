<script lang="ts">
	let {
		message,
		actionHref,
		actionLabel
	}: { message: string; actionHref?: string; actionLabel?: string } = $props();
</script>

<div
	class="flex flex-col items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] px-4 py-8 text-center"
	style="border: var(--border-hairline);"
>
	<p class="text-sm text-[var(--color-text-muted)]">{message}</p>
	{#if actionHref && actionLabel}
		<a href={actionHref} class="text-sm text-[var(--color-accent)] transition hover:underline">
			{actionLabel}
		</a>
	{/if}
</div>
