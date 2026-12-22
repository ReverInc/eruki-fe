<script lang="ts">
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';
	import { fade } from 'svelte/transition';
	import { page } from '$app/state';
	import { DownloadSimpleIcon, TrashIcon, UploadSimpleIcon, XIcon } from 'phosphor-svelte';
	import { buttonVariants } from '#lib/components/ui/button/index.ts';
	import Art from '#lib/ui/Art.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import Seo from '#lib/ui/Seo.svelte';
	import { focusFirst, holdsFocus, neighbourId, removeButton } from '#lib/ui/list-focus.ts';
	import { easeInOut, motionMs } from '#lib/ui/motion.ts';
	import { addToast } from '#lib/ui/toasts.svelte.ts';
	import ContinueCard from '#lib/ui/cards/ContinueCard.svelte';
	import Poster from '#lib/ui/cards/Poster.svelte';
	import {
		clearLocalHistory,
		hideFromContinue,
		importLocalHistory,
		readLocalHistory,
		removeLocalHistory,
		replaceLocalHistory,
		restoreLocalHistory
	} from '#lib/features/history/local-history.ts';
	import {
		clearSaved,
		importSaved,
		loadSaved,
		replaceSaved,
		restoreSaved,
		saved,
		unsave as unsaveTitle
	} from '#lib/features/library/saved.svelte.ts';
	import { formatAgo } from '#lib/domain/airing.ts';
	import { continueEntries, displayTitle, watchHref, type ContinueEntry, type HistoryEntry } from '#lib/domain/progress.ts';
	import { readTitleUpdates, refreshTitleUpdates } from '#lib/features/history/title-updates.ts';
	import type { TitleUpdate } from '#lib/api/schemas/anime.ts';
	import { slugify } from '#lib/domain/slug.ts';

	/** Everything here lives in this browser only, so the page fills in after mount. */
	let entries = $state<HistoryEntry[]>([]);
	let ready = $state(false);
	let nowMs = $state(0);
	let updates = $state.raw(new Map<number, TitleUpdate>());

	onMount(() => {
		entries = readLocalHistory();
		updates = readTitleUpdates();
		void refreshTitleUpdates(entries.map((e) => e.animeId)).then((latest) => (updates = latest));
		loadSaved();
		nowMs = Date.now();
		ready = true;
	});

	const tab = $derived(page.url.searchParams.get('tab') === 'saved' ? 'saved' : 'history');
	// A title with more to watch is a card and the rest a compact list, so nothing shows twice.
	const continuing = $derived(continueEntries(entries, updates, [], nowMs / 1000));
	const watched = $derived(entries.filter((e) => !continuing.some((c) => c.animeId === e.animeId)));

	let pageEl = $state<HTMLElement>();
	/** The empty state, once the last item in a tab is gone (Notice is focusable for this). */
	const NOTICE = ':scope > [tabindex="-1"]';
	// Removed cards fade where they stand while the rest glide into the gap.
	const glide = { duration: motionMs('slow'), easing: easeInOut };
	const leave = { duration: motionMs('fast') };

	/** Focus after a removal: the neighbour, else a heading, else the empty state. */
	function focusAfter(next: number | undefined, headings: string[]): void {
		focusFirst(pageEl, [...(next === undefined ? [] : [removeButton(next)]), ...headings, NOTICE]);
	}

	function removeCard(card: ContinueEntry): void {
		const next = neighbourId(continuing, card.animeId);
		const focused = holdsFocus(pageEl, card.animeId);
		hideFromContinue(card.historyId);
		entries = readLocalHistory();
		if (focused) focusAfter(next, ['#continue-title', '#watched-title']);
		addToast(`${displayTitle(card)} removed from Continue watching`, 'info', {
			label: 'Undo',
			run: () => {
				hideFromContinue(card.historyId, false);
				entries = readLocalHistory();
				focusFirst(pageEl, [removeButton(card.animeId)]);
			}
		});
	}

	function removeEntry(animeId: number): void {
		const next = neighbourId(watched, animeId);
		const focused = holdsFocus(pageEl, animeId);
		const removed = removeLocalHistory(animeId);
		entries = readLocalHistory();
		if (focused) focusAfter(next, ['#watched-title', '#continue-title']);
		if (!removed) return;
		addToast(`${displayTitle(removed.entry)} removed from History`, 'info', {
			label: 'Undo',
			run: () => {
				restoreLocalHistory(removed.entry, removed.index);
				entries = readLocalHistory();
				focusFirst(pageEl, [removeButton(animeId)]);
			}
		});
	}

	function unsave(animeId: number): void {
		const next = neighbourId(saved.items, animeId);
		const focused = holdsFocus(pageEl, animeId);
		const removed = unsaveTitle(animeId);
		if (focused) focusFirst(pageEl, [...(next === undefined ? [] : [removeButton(next)]), NOTICE]);
		if (!removed) return;
		addToast(`${removed.title.name} removed from Saved`, 'info', {
			label: 'Undo',
			run: () => {
				restoreSaved(removed.title, removed.index);
				focusFirst(pageEl, [removeButton(animeId)]);
			}
		});
	}

	function exportAll(): void {
		const data = { exportedAt: new Date().toISOString(), history: entries, saved: saved.items };
		const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
		const link = Object.assign(document.createElement('a'), { href: url, download: 'eruki-library.json' });
		link.click();
		// Revoking in the same tick can cancel the download in some browsers.
		setTimeout(() => URL.revokeObjectURL(url));
	}

	let fileInput = $state<HTMLInputElement>();

	const plural = (n: number) => `${n} ${n === 1 ? 'title' : 'titles'}`;

	/** Reads a file from Export back in. Merges rather than replaces, and offers Undo. */
	async function importFile(e: Event & { currentTarget: HTMLInputElement }): Promise<void> {
		const file = e.currentTarget.files?.[0];
		e.currentTarget.value = '';
		if (!file) return;
		let data: unknown;
		try {
			data = JSON.parse(await file.text());
		} catch {
			data = null;
		}
		const lists = data as { history?: unknown; saved?: unknown } | null;
		if (!lists || typeof lists !== 'object' || (!Array.isArray(lists.history) && !Array.isArray(lists.saved))) {
			addToast('That file isn’t a library export from Eruki', 'error');
			return;
		}
		const history = importLocalHistory(Array.isArray(lists.history) ? lists.history : []);
		const kept = importSaved(Array.isArray(lists.saved) ? lists.saved : []);
		entries = readLocalHistory();
		if (history.changed === 0 && kept.changed === 0) {
			addToast('Your library already has everything in that file', 'info');
			return;
		}
		const parts = [
			history.changed > 0 ? `${plural(history.changed)} to History` : '',
			kept.changed > 0 ? `${plural(kept.changed)} to Saved` : ''
		].filter(Boolean);
		addToast(`Added ${parts.join(' and ')}`, 'success', {
			label: 'Undo',
			run: () => {
				replaceLocalHistory(history.before);
				replaceSaved(kept.before);
				entries = readLocalHistory();
			}
		});
	}

	/** Clears the open tab at once and offers Undo, the same as removing one title. */
	function clearTab(): void {
		if (tab === 'history') {
			const before = entries;
			clearLocalHistory();
			entries = [];
			addToast('History cleared', 'info', {
				label: 'Undo',
				run: () => {
					before.forEach((e, i) => restoreLocalHistory(e, i));
					entries = readLocalHistory();
				}
			});
		} else {
			const before = saved.items;
			clearSaved();
			addToast('Saved titles cleared', 'info', {
				label: 'Undo',
				run: () => before.forEach((t, i) => restoreSaved(t, i))
			});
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

<div class="wrap grid gap-block pt-8 pb-page md:pt-12" bind:this={pageEl}>
	<header class="grid gap-group">
		<div>
			<p class="eyebrow mb-item">Library</p>
			<h1 class="font-display text-display">Your library</h1>
			<p class="mt-item text-label text-ink-3">Kept in this browser. Eruki checks these titles for new episodes and suggestions without storing your list. Export it to keep a copy, and import that copy in any browser.</p>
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
			{#if ready}
				<div class="ml-auto flex items-center gap-2">
					<input bind:this={fileInput} type="file" accept="application/json,.json" hidden onchange={importFile} />
					<button type="button" class={buttonVariants({ variant: 'quiet', size: 'sm' })} onclick={() => fileInput?.click()}
						><UploadSimpleIcon aria-hidden="true" />Import</button
					>
					{#if entries.length > 0 || saved.items.length > 0}
						<button type="button" class={buttonVariants({ variant: 'quiet', size: 'sm' })} onclick={exportAll}
							><DownloadSimpleIcon aria-hidden="true" />Export</button
						>
					{/if}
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
						<h2 id="continue-title" class="font-display text-heading" tabindex="-1">Continue watching</h2>
						<ul class="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
							{#each continuing as entry (entry.animeId)}
								<li data-anime-id={entry.animeId} animate:flip={glide} out:fade={leave}>
									<ContinueCard {entry} onremove={removeCard} />
								</li>
							{/each}
						</ul>
					</section>
				{/if}

				{#if watched.length > 0}
					<section aria-labelledby="watched-title" class="grid gap-group">
						<h2 id="watched-title" class="font-display text-heading" tabindex="-1">Watched</h2>
						<ul class={['grid overflow-hidden rounded-lg bg-surface-1 ring ring-line', watched.length > 1 && 'lg:grid-cols-2']}>
							{#each watched as entry (entry.animeId)}
								{@const name = displayTitle(entry)}
								<li
									class="group relative flex items-center border-b border-line bg-surface-1 transition-colors hover:bg-surface-2"
									data-anime-id={entry.animeId}
									animate:flip={glide}
									out:fade={leave}
								>
									<a href={watchHref(entry)} class="flex min-w-0 flex-1 items-center gap-3 py-3 pr-14 pl-3">
										<Art src={entry.coverImage} title={name} quiet class="aspect-poster w-11 shrink-0 rounded-sm" />
										<span class="min-w-0">
											<span class="clamp-1 text-card {entry.title ? 'text-ink' : 'text-ink-2 italic'}">{name}</span>
											<span class="dot-sep num mt-0.5 block text-label text-ink-3"
												><span>{entry.completed ? 'Watched' : 'Stopped at'} Ep {entry.episodeNumber}</span><span>{entry.category === 'dub' ? 'Dub' : 'Sub'}</span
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
				<li class="relative" data-anime-id={s.animeId} animate:flip={glide} out:fade={leave}>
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
