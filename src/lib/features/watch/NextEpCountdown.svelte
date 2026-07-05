<script lang="ts">
	import { formatAbsolute, formatCountdown } from '$lib/domain/airing';

	let { next }: { next: { episode: number; airingAt: number } | null } = $props();

	let now = $state(Date.now());
	let reduced = $state(false);

	$effect(() => {
		reduced =
			typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduced || !next) return;
		const id = setInterval(() => {
			now = Date.now();
		}, 1000);
		return () => clearInterval(id);
	});

	let msUntil = $derived(next ? Math.max(0, next.airingAt * 1000 - now) : 0);
</script>

{#if next}
	<div
		class="flex flex-col gap-1 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-3"
		style="border: var(--border-hairline);"
	>
		<span class="text-sm font-semibold text-[var(--color-text-primary)]">
			{#if reduced}
				Episode {next.episode} · {formatAbsolute(next.airingAt)}
			{:else}
				Episode {next.episode} in {formatCountdown(msUntil)}
			{/if}
		</span>
		<span class="text-[11px] text-[var(--color-text-muted)]">{formatAbsolute(next.airingAt)}</span>
	</div>
{/if}
