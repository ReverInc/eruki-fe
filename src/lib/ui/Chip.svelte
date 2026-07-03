<script lang="ts">
	import type { Snippet } from 'svelte';

	let { mono = false, children }: { mono?: boolean; children: Snippet } = $props();
</script>

<span
	class="inline-flex items-center rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-1.5 py-0.5 text-xs text-[var(--color-text-secondary)]"
	class:font-mono={mono}
>
	{@render children()}
</span>
