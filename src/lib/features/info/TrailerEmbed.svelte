<script lang="ts">
	import { PlayIcon } from 'phosphor-svelte';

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
	class="relative aspect-video w-full max-w-[720px] overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)]"
	style="border: var(--border-hairline);"
>
	{#if playing}
		<iframe
			src="https://www.youtube.com/embed/{videoId}?autoplay=1"
			title="{title} trailer"
			class="h-full w-full"
			allow="autoplay; encrypted-media"
			allowfullscreen
		></iframe>
	{:else}
		<button
			type="button"
			class="group relative h-full w-full"
			aria-label="Play trailer for {title} on YouTube"
			onclick={() => (playing = true)}
		>
			{#if poster}
				<img
					src={poster}
					alt=""
					aria-hidden="true"
					loading="lazy"
					referrerpolicy="no-referrer"
					class="absolute inset-0 h-full w-full object-cover transition duration-[var(--transition-fast)] group-hover:brightness-[0.55]"
					style="object-position: center 30%;"
				/>
			{/if}
			<span class="absolute inset-0" style="background: rgba(10,13,17,0.35);"></span>
			<span class="relative flex h-full w-full flex-col items-center justify-center gap-2">
				<span
					class="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-accent)] text-[var(--color-on-accent)] transition-transform duration-[var(--transition-fast)] group-hover:scale-105 motion-reduce:transform-none"
				>
					<PlayIcon size={22} weight="fill" />
				</span>
				<span class="text-[11px] uppercase tracking-[0.08em] text-[var(--color-text-secondary)]">
					Play trailer on YouTube
				</span>
			</span>
		</button>
	{/if}
</div>
