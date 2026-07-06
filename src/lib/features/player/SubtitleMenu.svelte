<script lang="ts">
	import { SubtitlesIcon } from 'phosphor-svelte';

	let {
		tracks,
		selected,
		onSelect
	}: {
		tracks: { index: number; label: string; isAI: boolean }[];
		selected: number;
		onSelect: (index: number) => void;
	} = $props();

	let open = $state(false);

	const buttonLabel = $derived(selected === -1 ? 'Off' : (tracks.find((t) => t.index === selected)?.label ?? 'Off'));

	function choose(index: number): void {
		onSelect(index);
		open = false;
	}
</script>

<div class="relative">
	<button
		type="button"
		class="flex max-w-[110px] items-center gap-1 rounded-[var(--radius-sm)] px-2 py-1 text-xs text-white/80 transition hover:bg-white/10 hover:text-white"
		aria-expanded={open}
		aria-label="Subtitles"
		onclick={() => (open = !open)}
	>
		<SubtitlesIcon size={14} class="shrink-0" />
		<span class="truncate">{buttonLabel}</span>
	</button>
	{#if open}
		<button
			type="button"
			class="fixed inset-0 z-40 cursor-default"
			aria-label="Close subtitle menu"
			onclick={() => (open = false)}
		></button>
		<div
			class="absolute bottom-[calc(100%+6px)] right-0 z-50 w-44 rounded-[var(--radius-sm)] bg-[var(--color-bg-surface)] p-1 text-xs text-[var(--color-text-secondary)] shadow-[var(--shadow-card)]"
			style="border: var(--border-hairline);"
		>
			<button
				type="button"
				class="block w-full rounded-[var(--radius-sm)] px-2 py-1 text-left transition hover:bg-[var(--color-bg-elevated)]"
				class:text-[var(--color-accent)]={selected === -1}
				onclick={() => choose(-1)}
			>
				Subs off
			</button>
			{#each tracks as t (t.index)}
				<button
					type="button"
					class="flex w-full items-center justify-between gap-1.5 rounded-[var(--radius-sm)] px-2 py-1 text-left transition hover:bg-[var(--color-bg-elevated)]"
					class:text-[var(--color-accent)]={selected === t.index}
					onclick={() => choose(t.index)}
				>
					<span class="truncate">{t.label}</span>
					{#if t.isAI}
						<span class="shrink-0 rounded-[var(--radius-sm)] bg-[var(--color-accent-10)] px-1 text-[9px] font-bold text-[var(--color-accent)]">
							AI
						</span>
					{/if}
				</button>
			{/each}
		</div>
	{/if}
</div>
