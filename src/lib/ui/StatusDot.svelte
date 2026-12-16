<script lang="ts">
	import { statusKey, statusLabel } from '#lib/domain/status.ts';

	let { status }: { status: string | null } = $props();
</script>

<span
	class="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
	style="background: var(--color-status-{statusKey(status)});"
	title={statusLabel(status)}
	aria-hidden="true"
></span>
