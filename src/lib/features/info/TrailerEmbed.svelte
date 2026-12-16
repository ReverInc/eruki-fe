<script lang="ts">
	import { PlayIcon } from 'phosphor-svelte';
	import Art from '#lib/ui/Art.svelte';

	/**
	 * A facade, not an embed, until it is asked for. At rest this is the title's
	 * own artwork on this project's own chrome; YouTube's player, branding and
	 * scripts only load after a deliberate click. That keeps a third-party
	 * frame - and everything it drags in - off a page nobody came here to watch
	 * a trailer on, and it stops the trailer from out-shouting the synopsis.
	 */
	let {
		videoId,
		poster,
		title
	}: {
		videoId: string;
		poster: string | null;
		title: string;
	} = $props();

	let playing = $state(false);
</script>

<div
	class="relative aspect-video w-full overflow-hidden rounded-md bg-surface-1 shadow-[inset_0_0_0_1px_var(--color-line)]"
>
	{#if playing}
		<iframe
			src="https://www.youtube-nocookie.com/embed/{videoId}?autoplay=1"
			title="{title} trailer"
			class="h-full w-full"
			allow="autoplay; encrypted-media; picture-in-picture"
			allowfullscreen
		></iframe>
	{:else}
		<button
			type="button"
			class="group relative h-full w-full"
			aria-label="Play the {title} trailer from YouTube"
			onclick={() => (playing = true)}
		>
			<Art src={poster} {title} quiet class="absolute inset-0 opacity-80 transition-opacity duration-(--duration-fast) group-hover:opacity-60" />
			<span class="relative flex h-full w-full items-center justify-center gap-3">
				<span
					class="grid size-12 place-items-center rounded-full bg-accent text-on-accent transition-transform duration-(--duration-fast) group-hover:scale-105"
				>
					<PlayIcon weight="fill" class="text-xl" aria-hidden="true" />
				</span>
				<span class="text-small font-semibold text-ink">Play trailer</span>
			</span>
		</button>
	{/if}
</div>
