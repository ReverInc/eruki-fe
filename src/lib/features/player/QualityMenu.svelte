<script lang="ts">
	import { GearSixIcon } from 'phosphor-svelte';
	import type { QualityLevel } from './hls-controller';

	let {
		levels,
		selected,
		activeIndex,
		onSelect
	}: {
		levels: QualityLevel[];
		selected: number | 'auto';
		activeIndex: number;
		onSelect: (level: number | 'auto') => void;
	} = $props();

	let open = $state(false);

	function qualityLabel(height: number): string {
		if (height >= 2160) return '4K';
		if (height >= 1080) return '1080p';
		if (height >= 720) return '720p';
		if (height >= 480) return '480p';
		return `${height}p`;
	}

	const buttonLabel = $derived.by(() => {
		if (selected === 'auto') {
			const active = levels.find((l) => l.index === activeIndex);
			return active ? `Auto · ${qualityLabel(active.height)}` : 'Auto';
		}
		const current = levels.find((l) => l.index === selected);
		return current ? qualityLabel(current.height) : 'Auto';
	});

	function choose(level: number | 'auto'): void {
		onSelect(level);
		open = false;
	}
</script>

{#if levels.length > 1}
	<div class="relative">
		<button
			type="button"
			class="flex items-center gap-1 rounded-[var(--radius-sm)] px-2 py-1 text-xs text-white/80 transition hover:bg-white/10 hover:text-white"
			aria-expanded={open}
			aria-label="Quality"
			onclick={() => (open = !open)}
		>
			<GearSixIcon size={14} />
			{buttonLabel}
		</button>
		{#if open}
			<button
				type="button"
				class="fixed inset-0 z-40 cursor-default"
				aria-label="Close quality menu"
				onclick={() => (open = false)}
			></button>
			<div
				class="absolute bottom-[calc(100%+6px)] right-0 z-50 w-32 rounded-[var(--radius-sm)] bg-[var(--color-bg-surface)] p-1 text-xs text-[var(--color-text-secondary)] shadow-[var(--shadow-card)]"
				style="border: var(--border-hairline);"
			>
				<button
					type="button"
					class="block w-full rounded-[var(--radius-sm)] px-2 py-1 text-left transition hover:bg-[var(--color-bg-elevated)]"
					class:text-[var(--color-accent)]={selected === 'auto'}
					onclick={() => choose('auto')}
				>
					Auto
				</button>
				{#each levels as l (l.index)}
					<button
						type="button"
						class="block w-full rounded-[var(--radius-sm)] px-2 py-1 text-left transition hover:bg-[var(--color-bg-elevated)]"
						class:text-[var(--color-accent)]={selected === l.index}
						onclick={() => choose(l.index)}
					>
						{qualityLabel(l.height)}
					</button>
				{/each}
			</div>
		{/if}
	</div>
{/if}
