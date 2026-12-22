<script lang="ts">
	import { onDestroy } from 'svelte';
	import { CaretDownIcon } from 'phosphor-svelte';

	/** Arrow keys pick every option they pass, so the page moves only once they rest. */
	const SETTLE_MS = 300;

	/** A native select in the toolbar's look, as wide as the option it shows. `any` is the option for no choice. */
	let {
		label,
		any,
		value,
		options,
		onchange
	}: {
		label: string;
		any?: string;
		value: string;
		options: { value: string; label: string }[];
		onchange: (value: string) => void;
	} = $props();

	let timer: ReturnType<typeof setTimeout> | undefined;
	function pick(e: Event & { currentTarget: HTMLSelectElement }): void {
		const picked = e.currentTarget.value;
		clearTimeout(timer);
		timer = setTimeout(() => onchange(picked), SETTLE_MS);
	}
	onDestroy(() => clearTimeout(timer));
</script>

<label class="relative min-w-0">
	<span class="sr-only">{label}</span>
	<select class="select num field-sizing-content max-w-full truncate" {value} onchange={pick}>
		{#if any}<option value="">{any}</option>{/if}
		{#each options as o (o.value)}<option value={o.value}>{o.label}</option>{/each}
	</select>
	<CaretDownIcon class="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink-3" aria-hidden="true" />
</label>
