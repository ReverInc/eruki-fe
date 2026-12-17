<script lang="ts" module>
	import { type VariantProps, tv } from 'tailwind-variants';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';
	import { cn, type WithElementRef } from '#lib/utils.ts';

	// Marquee buttons (DESIGN.md, Components). Shape is rounded-md; only icon buttons are round.
	export const buttonVariants = tv({
		base: 'inline-flex shrink-0 items-center justify-center gap-item whitespace-nowrap font-semibold select-none transition-[background-color,color,box-shadow,transform] duration-(--duration-fast) ease-(--ease-out) active:scale-[.97] disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:shrink-0',
		variants: {
			variant: {
				primary:
					'bg-accent text-on-accent shadow-[inset_0_1px_0_rgb(255_255_255/.14)] hover:bg-accent-hover active:bg-accent-press',
				ghost: 'bg-ink/8 text-ink shadow-[inset_0_0_0_1px_var(--color-line)] hover:bg-ink/13',
				quiet: 'text-ink-2 hover:bg-ink/7 hover:text-ink',
				icon: 'rounded-full text-ink-2 hover:bg-ink/9 hover:text-ink active:scale-[.92]'
			},
			size: {
				default: 'h-12 rounded-md px-6 text-[15px] [&_svg]:size-[18px]',
				sm: 'h-10 rounded-md px-4 text-sm pointer-coarse:h-11 [&_svg]:size-4',
				icon: 'size-11 rounded-full [&_svg]:size-5'
			}
		},
		compoundVariants: [{ variant: 'icon', class: 'px-0' }],
		defaultVariants: { variant: 'primary', size: 'default' }
	});

	export type ButtonVariant = VariantProps<typeof buttonVariants>['variant'];
	export type ButtonSize = VariantProps<typeof buttonVariants>['size'];

	export type ButtonProps = WithElementRef<HTMLButtonAttributes> &
		WithElementRef<HTMLAnchorAttributes> & {
			variant?: ButtonVariant;
			size?: ButtonSize;
		};
</script>

<script lang="ts">
	let {
		class: className,
		variant = 'primary',
		size = 'default',
		ref = $bindable(null),
		href = undefined,
		type = 'button',
		disabled,
		children,
		...restProps
	}: ButtonProps = $props();
</script>

{#if href}
	<a
		bind:this={ref}
		data-slot="button"
		class={cn(buttonVariants({ variant, size }), className)}
		href={disabled ? undefined : href}
		aria-disabled={disabled}
		role={disabled ? 'link' : undefined}
		tabindex={disabled ? -1 : undefined}
		{...restProps}
	>
		{@render children?.()}
	</a>
{:else}
	<button
		bind:this={ref}
		data-slot="button"
		class={cn(buttonVariants({ variant, size }), className)}
		{type}
		{disabled}
		{...restProps}
	>
		{@render children?.()}
	</button>
{/if}
