<script lang="ts">
	import { ShareNetworkIcon } from 'phosphor-svelte';
	import Chip from '#lib/ui/Chip.svelte';
	import { addToast } from '#lib/ui/toasts.svelte.ts';
	import { airedDate } from '#lib/domain/episodes.ts';

	// Server selection moved into the player: the server list is what a category
	// request returns, so the two belong next to the iframe they mount.
	let {
		episode,
		category,
		onCategoryChange,
		title
	}: {
		episode: { number: number; title: string | null; aired: string | null };
		category: 'sub' | 'dub';
		onCategoryChange: (c: 'sub' | 'dub') => void;
		title: string;
	} = $props();


	async function handleShare(): Promise<void> {
		const shareTitle = `${title} - Episode ${episode.number}`;
		const url = typeof window !== 'undefined' ? window.location.href : '';
		if (typeof navigator !== 'undefined' && navigator.share) {
			try {
				await navigator.share({ title: shareTitle, url });
				return;
			} catch {
				return;
			}
		}
		try {
			await navigator.clipboard.writeText(url);
			addToast('Link copied');
		} catch {
			/* clipboard unavailable, nothing more we can do */
		}
	}
</script>

<div class="flex flex-col gap-2">
	<div class="flex flex-wrap items-start justify-between gap-3">
		<h1 class="text-[18px] font-semibold text-[var(--color-text-primary)]">
			{episode.number}. {episode.title || `Episode ${episode.number}`}
		</h1>
		<div class="flex shrink-0 items-center gap-3">
			<label class="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
				Audio
				<select
					class="rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2 py-1 text-xs text-[var(--color-text-primary)]"
					style="border: var(--border-hairline);"
					value={category}
					onchange={(e) => onCategoryChange(e.currentTarget.value === 'dub' ? 'dub' : 'sub')}
				>
					<option value="sub">Sub</option>
					<option value="dub">Dub</option>
				</select>
			</label>
		</div>
	</div>

	<div class="flex flex-wrap items-center gap-2">
		{#if airedDate(episode.aired)}
			<Chip>{airedDate(episode.aired)}</Chip>
		{/if}
		<button
			type="button"
			class="flex items-center gap-1.5 rounded-[var(--radius-sm)] px-2 py-1 text-xs text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-elevated)]"
			onclick={handleShare}
		>
			<ShareNetworkIcon size={14} />
			Share
		</button>
	</div>

</div>
