<script lang="ts">
	import { ShareNetworkIcon } from 'phosphor-svelte';
	import Chip from '$lib/ui/Chip.svelte';
	import { addToast } from '$lib/ui/toasts.svelte';
	import { stripHtml } from '$lib/domain/text';

	let {
		episode,
		category,
		serverIndex,
		serverCount,
		onCategoryChange,
		onServerChange,
		title
	}: {
		episode: { number: number; title: string; airdate?: string | null; description?: string | null };
		category: 'sub' | 'dub';
		serverIndex: number;
		serverCount: number;
		onCategoryChange: (c: 'sub' | 'dub') => void;
		onServerChange: (i: number) => void;
		title: string;
	} = $props();

	let expanded = $state(false);

	const description = $derived(stripHtml(episode.description));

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
		<h1 class="text-[18px] font-bold text-[var(--color-text-primary)]">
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
			{#if serverCount > 1}
				<label class="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
					Server
					<select
						class="rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2 py-1 text-xs text-[var(--color-text-primary)]"
						style="border: var(--border-hairline);"
						value={serverIndex}
						onchange={(e) => onServerChange(Number(e.currentTarget.value))}
					>
						{#each Array.from({ length: serverCount }) as _, i (i)}
							<option value={i}>Server {i + 1}</option>
						{/each}
					</select>
				</label>
			{/if}
		</div>
	</div>

	<div class="flex flex-wrap items-center gap-2">
		{#if episode.airdate}
			<Chip>{episode.airdate}</Chip>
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

	{#if description}
		<div class="text-sm text-[var(--color-text-secondary)]">
			<p class:line-clamp-3={!expanded}>{description}</p>
			{#if description.length > 180}
				<button
					type="button"
					class="mt-1 text-xs font-semibold text-[var(--color-accent)]"
					onclick={() => (expanded = !expanded)}
				>
					{expanded ? 'less' : 'more'}
				</button>
			{/if}
		</div>
	{/if}
</div>
