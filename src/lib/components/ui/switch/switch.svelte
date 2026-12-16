<script lang="ts">
	import { Switch as SwitchPrimitive } from 'bits-ui';
	import { cn, type WithoutChildrenOrChild } from '#lib/utils.ts';

	// Marquee toggle: 30x18 track that turns accent when on. The ::after widens the hit area to 44px.
	let {
		ref = $bindable(null),
		class: className,
		checked = $bindable(false),
		...restProps
	}: WithoutChildrenOrChild<SwitchPrimitive.RootProps> = $props();
</script>

<SwitchPrimitive.Root
	bind:ref
	bind:checked
	data-slot="switch"
	class={cn(
		'group relative inline-flex h-[18px] w-[30px] shrink-0 items-center rounded-full bg-surface-3 shadow-[inset_0_0_0_1px_var(--color-line-strong)] transition-colors duration-(--duration-fast) after:absolute after:-inset-x-2 after:-inset-y-[13px] data-[state=checked]:bg-accent data-[state=checked]:shadow-none data-disabled:opacity-40',
		className
	)}
	{...restProps}
>
	<SwitchPrimitive.Thumb
		data-slot="switch-thumb"
		class="pointer-events-none ml-0.5 block size-3.5 rounded-full bg-ink-2 transition-[transform,background-color] duration-(--duration-base) ease-(--ease-out) data-[state=checked]:translate-x-3 data-[state=checked]:bg-white"
	/>
</SwitchPrimitive.Root>
