<script lang="ts">
	import { tick } from 'svelte';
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
	let frameEl = $state<HTMLIFrameElement>();

	async function play(): Promise<void> {
		playing = true;
		await tick();
		frameEl?.focus();
	}
</script>

<div
	class="relative aspect-video w-full overflow-hidden rounded-lg bg-surface-1 inset-ring inset-ring-line"
>
	{#if playing}
		<iframe
			bind:this={frameEl}
			tabindex="-1"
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
			onclick={play}
		>
			<Art src={poster} {title} quiet class="absolute inset-0" />
			<span
				class="pointer-events-none absolute inset-0 bg-scrim transition-opacity duration-(--duration-fast) group-hover:opacity-80"
				aria-hidden="true"
			></span>
			<span class="relative flex h-full w-full items-center justify-center gap-3">
				<span
					class="grid size-12 place-items-center rounded-full bg-accent text-on-accent transition-transform duration-(--duration-fast) group-hover:scale-105"
				>
					<PlayIcon weight="fill" class="size-5" aria-hidden="true" />
				</span>
				<span class="text-small font-semibold text-ink">Play trailer</span>
			</span>
		</button>
	{/if}
</div>
