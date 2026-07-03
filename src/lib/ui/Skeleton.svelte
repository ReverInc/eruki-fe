<script lang="ts">
	let { class: className = '' }: { class?: string } = $props();
</script>

<div class="animate-pulse rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] {className}"></div>
