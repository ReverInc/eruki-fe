<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { DownloadSimpleIcon, TrashIcon, XIcon } from 'phosphor-svelte';
	import { buttonVariants } from '#lib/components/ui/button/index.ts';
	import Art from '#lib/ui/Art.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import Seo from '#lib/ui/Seo.svelte';
	import ContinueCard from '#lib/ui/cards/ContinueCard.svelte';
	import Poster from '#lib/ui/cards/Poster.svelte';
	import { clearLocalHistory, readLocalHistory, removeLocalHistory } from '#lib/features/history/local-history.ts';
	import { clearSaved, loadSaved, saved, unsave } from '#lib/features/library/saved.svelte.ts';
	import { formatAgo } from '#lib/domain/airing.ts';
	import { displayTitle, watchHref, type HistoryEntry } from '#lib/domain/progress.ts';
	import { slugify } from '#lib/domain/slug.ts';

	/** Everything here lives in this browser only, so the page fills in after mount. */
	let entries = $state<HistoryEntry[]>([]);
	let ready = $state(false);
	let nowMs = $state(0);

	onMount(() => {
		entries = readLocalHistory();
		loadSaved();
		nowMs = Date.now();
		ready = true;
	});

	const tab = $derived(page.url.searchParams.get('tab') === 'saved' ? 'saved' : 'history');
	// In-progress episodes are cards; finished ones a compact list, so nothing shows twice.
	const continuing = $derived(entries.filter((e) => !e.completed));
	const finished = $derived(entries.filter((e) => e.completed));

	function removeEntry(animeId: number): void {
		removeLocalHistory(animeId);
		entries = entries.filter((e) => e.animeId !== animeId);
	}

	function exportAll(): void {
		const data = { exportedAt: new Date().toISOString(), history: entries, saved: saved.items };
		const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
		const link = Object.assign(document.createElement('a'), { href: url, download: 'eruki-library.json' });
		link.click();
		// Revoking in the same tick can cancel the download in some browsers.
		setTimeout(() => URL.revokeObjectURL(url));
	}

	function clearTab(): void {
		if (tab === 'history') {
			if (!confirm("Clear your watch history?\n\nThis removes every title in History from this browser. You can’t undo this, so export first if you want a copy.")) return;
			clearLocalHistory();
			entries = [];
		} else {
			if (!confirm("Clear your saved titles?\n\nThis removes every title in Saved from this browser. You can’t undo this, so export first if you want a copy.")) return;
			clearSaved();
		}
	}

	const tabs = $derived([
		{ id: 'history', label: 'History', count: entries.length, href: '/library' },
		{ id: 'saved', label: 'Saved', count: saved.items.length, href: '/library?tab=saved' }
	]);
	const empty = $derived(tab === 'history' ? entries.length === 0 : saved.items.length === 0);
</script>

<!-- Somebody's own viewing: never indexed. -->
<Seo title="Library" description="Your watch history and saved titles, kept in this browser." noindex />

<div class="wrap grid gap-block pt-8 pb-page md:pt-12">
	<header class="grid gap-group">
		<div>
			<p class="eyebrow mb-item">Library</p>
			<h1 class="font-display text-display">Your library</h1>
			<p class="mt-item text-label text-ink-3">Kept in this browser only. Export it to keep a copy.</p>
		</div>
		<div class="flex flex-wrap items-center gap-3">
			<nav
				class="inline-flex rounded-full bg-surface-2 p-0.5 inset-ring inset-ring-line"
				aria-label="Library"
			>
				{#each tabs as t (t.id)}
					<a
						href={t.href}
						data-sveltekit-reset="false"
						aria-current={t.id === tab ? 'page' : undefined}
						class="inline-flex h-10 items-center gap-2 rounded-full px-4 text-label font-semibold text-ink-2 transition-colors duration-(--duration-fast) hover:text-ink aria-[current=page]:bg-surface-3 aria-[current=page]:text-ink pointer-coarse:h-11"
						>{t.label}{#if ready}<span class="num text-ink-3">{t.count}</span>{/if}</a
					>
				{/each}
			</nav>
			{#if ready && (entries.length > 0 || saved.items.length > 0)}
				<div class="ml-auto flex items-center gap-2">
					<button type="button" class={buttonVariants({ variant: 'quiet', size: 'sm' })} onclick={exportAll}
						><DownloadSimpleIcon aria-hidden="true" />Export</button
					>
					{#if !empty}
						<button type="button" class={buttonVariants({ variant: 'quiet', size: 'sm' })} onclick={clearTab}
							><TrashIcon aria-hidden="true" />{tab === 'history' ? 'Clear history' : 'Clear saved titles'}</button
						>
					{/if}
				</div>
			{/if}
		</div>
	</header>

	{#if !ready}
		<!-- Each placeholder takes its card's grid, art shape and text lines, so nothing moves when the list arrives. -->
		{#if tab === 'history'}
			<ul class="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5" aria-busy="true" aria-label="Loading history">
				{#each { length: 4 } as _, i (i)}
					<li class="animate-pulse">
						<div class="aspect-video rounded-md bg-surface-1"></div>
						<p class="mt-3 text-card"><span class="inline-block w-3/4 rounded-sm bg-surface-1">&nbsp;</span></p>
						<p class="mt-1 text-label"><span class="inline-block w-1/3 rounded-sm bg-surface-1">&nbsp;</span></p>
					</li>
				{/each}
			</ul>
		{:else}
			<ul
				class="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7"
				aria-busy="true"
				aria-label="Loading saved titles"
			>
				{#each { length: 6 } as _, i (i)}
					<li class="animate-pulse">
						<div class="aspect-poster rounded-md bg-surface-1"></div>
						<p class="mt-3 text-card"><span class="inline-block w-3/4 rounded-sm bg-surface-1">&nbsp;</span></p>
						<p class="mt-1 text-label"><span class="inline-block w-1/3 rounded-sm bg-surface-1">&nbsp;</span></p>
					</li>
				{/each}
			</ul>
		{/if}
	{:else if tab === 'history'}
		{#if entries.length === 0}
			<Notice title="Nothing watched yet" body="Episodes you play show up here, with where you stopped.">
				{#snippet action()}<a class="see-all bg-surface-2" href="/seasonal">Browse this season</a>{/snippet}
			</Notice>
		{:else}
			<div class="grid gap-section">
				{#if continuing.length > 0}
					<section aria-labelledby="continue-title" class="grid gap-group">
						<h2 id="continue-title" class="font-display text-heading">Continue watching</h2>
						<ul class="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
							{#each continuing as entry (entry.animeId)}
								<li><ContinueCard {entry} onremove={removeEntry} /></li>
							{/each}
						</ul>
					</section>
				{/if}

				{#if finished.length > 0}
					<section aria-labelledby="finished-title" class="grid gap-group">
						<h2 id="finished-title" class="font-display text-heading">Finished</h2>
						<ul class={['grid overflow-hidden rounded-lg bg-surface-1 ring ring-line', finished.length > 1 && 'lg:grid-cols-2']}>
							{#each finished as entry (entry.animeId)}
								{@const name = displayTitle(entry)}
								<li class="group relative flex items-center border-b border-line transition-colors hover:bg-surface-2">
									<a href={watchHref(entry)} class="flex min-w-0 flex-1 items-center gap-3 py-3 pr-14 pl-3">
										<Art src={entry.coverImage} title={name} quiet class="aspect-poster w-11 shrink-0 rounded-sm" />
										<span class="min-w-0">
											<span class="clamp-1 text-card {entry.title ? 'text-ink' : 'text-ink-2 italic'}">{name}</span>
											<span class="dot-sep num mt-0.5 block text-label text-ink-3"
												><span>Watched Ep {entry.episodeNumber}</span><span>{entry.category === 'dub' ? 'Dub' : 'Sub'}</span
												><span>{formatAgo(Math.floor(Date.parse(entry.watchedAt) / 1000), nowMs)}</span></span
											>
										</span>
									</a>
									<button
										type="button"
										class="icon-btn absolute right-2"
										aria-label="Remove {name} from history"
										onclick={() => removeEntry(entry.animeId)}><XIcon size={16} aria-hidden="true" /></button
									>
								</li>
							{/each}
						</ul>
					</section>
				{/if}
			</div>
		{/if}
	{:else if saved.items.length === 0}
		<Notice title="Nothing saved yet" body="Press Save on a title’s page to keep it here for later.">
			{#snippet action()}<a class="see-all bg-surface-2" href="/seasonal">Browse this season</a>{/snippet}
		</Notice>
	{:else}
		<ul class="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7">
			{#each saved.items as s (s.animeId)}
				<li class="relative">
					<Poster href="/info/{s.animeId}/{slugify(s.romaji)}" title={s.name} src={s.coverImage} tint={s.coverColor}>
						{#snippet meta()}<span>Saved {formatAgo(Math.floor(Date.parse(s.savedAt) / 1000), nowMs)}</span>{/snippet}
					</Poster>
					<button
						type="button"
						class="icon-btn absolute top-2 right-2 bg-canvas/70 backdrop-blur-sm"
						aria-label="Remove {s.name} from Saved"
						onclick={() => unsave(s.animeId)}><XIcon size={16} aria-hidden="true" /></button
					>
				</li>
			{/each}
		</ul>
	{/if}
</div>
