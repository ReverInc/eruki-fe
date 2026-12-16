<script lang="ts" generics="T extends string">
	import { ToggleGroup } from 'bits-ui';
	import { cn } from '#lib/utils.ts';

	// Marquee segmented control (DESIGN.md): a rounded-full track for two- or three-way choices.
	let {
		value = $bindable(),
		options,
		label,
		class: className,
		onchange
	}: {
		value: T;
		options: { value: T; label: string }[];
		label: string;
		class?: string;
		onchange?: (value: T) => void;
	} = $props();
</script>

<ToggleGroup.Root
	type="single"
	bind:value={
		() => value,
		(next) => {
			// A single toggle group clears when the active item is pressed again; keep one selected.
			if (!next || next === value) return;
			value = next as T;
			onchange?.(value);
		}
	}
	aria-label={label}
	class={cn(
		'inline-flex rounded-full bg-surface-2 p-[3px] shadow-[inset_0_0_0_1px_var(--color-line)]',
		className
	)}
>
	{#each options as option (option.value)}
		<ToggleGroup.Item
			value={option.value}
			class="h-[38px] rounded-full px-3.5 text-label font-semibold text-ink-2 transition-colors duration-(--duration-fast) hover:text-ink data-[state=on]:bg-surface-3 data-[state=on]:text-ink data-[state=on]:shadow-[inset_0_1px_0_rgb(255_255_255/.06)] pointer-coarse:h-11"
		>
			{option.label}
		</ToggleGroup.Item>
	{/each}
</ToggleGroup.Root>
