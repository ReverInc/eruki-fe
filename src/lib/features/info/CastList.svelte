<script lang="ts">
	import { CaretDownIcon } from 'phosphor-svelte';
	import Art from '#lib/ui/Art.svelte';
	import type { AnimeDetail } from '#lib/api/schemas/anime.ts';

	/** Characters and their Japanese voices, collapsed until asked for. */
	let { characters, tint }: { characters: AnimeDetail['characters']; tint: string | null } = $props();
</script>

<details class="disclosure">
	<summary>
		<span class="font-display text-heading font-bold">Characters and cast</span>
		<span class="num text-small font-medium text-ink-3">{characters.length}</span>
		<CaretDownIcon class="caret" aria-hidden="true" />
	</summary>
	<ul class="mt-group grid gap-3 sm:grid-cols-2">
		{#each characters as c (c.id)}
			<li class="flex items-center gap-inset rounded-md bg-surface-1 p-inset shadow-[inset_0_0_0_1px_var(--color-line)]">
				<Art src={c.image} title={c.name} {tint} quiet class="size-14 shrink-0 rounded-full" />
				<div class="min-w-0">
					<p class="clamp-1 font-semibold">{c.name}</p>
					<p class="text-label text-ink-3">{c.role === 'MAIN' ? 'Main' : c.role === 'BACKGROUND' ? 'Background' : 'Supporting'}</p>
				</div>
				{#if c.voiceActor}
					<div class="ml-auto min-w-0 text-right">
						<p class="clamp-1 text-small font-medium text-ink-2">{c.voiceActor.name}</p>
						<p class="text-label text-ink-3">Japanese voice</p>
					</div>
				{/if}
			</li>
		{/each}
	</ul>
</details>
