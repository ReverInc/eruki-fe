<script lang="ts">
	import { ArrowClockwiseIcon } from 'phosphor-svelte';

	/**
	 * Two states where a numbered episode list would be a lie:
	 *
	 * - `provisional`: the rows exist, but they are placeholders produced by a
	 *   transient Jikan failure. The backend caches that case for ~60 s rather
	 *   than 12 h precisely so it can be asked again, so this reads as "still
	 *   loading", not as the episode list.
	 * - `failed`: the request errored outright. Intermittent upstream failures
	 *   are expected here and usually clear on retry, so this is not terminal.
	 */
	let {
		reason,
		retrying = false,
		onRetry
	}: {
		reason: 'provisional' | 'failed';
		retrying?: boolean;
		onRetry: () => void;
	} = $props();
</script>

<div
	class="flex flex-col items-start gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-3 sm:flex-row sm:items-center sm:justify-between"
	style="border: var(--border-hairline);"
>
	<div class="flex flex-col gap-0.5">
		<span class="text-[13px] font-semibold text-[var(--color-text-primary)]">
			{reason === 'provisional' ? 'Still loading episodes' : "Couldn't load episodes"}
		</span>
		<span class="text-xs text-[var(--color-text-muted)]">
			{reason === 'provisional'
				? 'The episode list has not come back from the source yet. It usually appears within a minute.'
				: 'The episode source did not respond. This is usually temporary.'}
		</span>
	</div>
	<button
		type="button"
		class="flex shrink-0 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-highest)] disabled:opacity-50"
		disabled={retrying}
		onclick={onRetry}
	>
		<ArrowClockwiseIcon size={14} />
		{retrying ? 'Checking…' : 'Try again'}
	</button>
</div>
