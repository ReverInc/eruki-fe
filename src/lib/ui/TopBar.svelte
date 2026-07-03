<script lang="ts">
	import { goto } from '$app/navigation';
	import { getTrending } from '$lib/api/endpoints/anime';
	import { slugify } from '$lib/domain/slug';
	import { List, MagnifyingGlass, Shuffle, User } from 'phosphor-svelte';
	import CommandPalette from '$lib/features/search/CommandPalette.svelte';
	import { addToast } from './toasts.svelte';

	let { onmenu }: { onmenu: () => void } = $props();

	let randomInFlight = $state(false);

	async function handleRandom(): Promise<void> {
		if (randomInFlight) return;
		randomInFlight = true;
		try {
			const ctx = { fetch: window.fetch };
			const page = 1 + Math.floor(Math.random() * 5);
			const res = await getTrending(ctx, { sort: 'POPULARITY_DESC', page, perPage: 20 });
			if (res.items.length === 0) {
				addToast('Random pick failed, try again', 'error');
				return;
			}
			const pick = res.items[Math.floor(Math.random() * res.items.length)];
			goto(`/watch/${pick.id}/${slugify(pick.title)}`);
		} catch {
			addToast('Random pick failed, try again', 'error');
		} finally {
			randomInFlight = false;
		}
	}

	function handleAvatar(): void {
		addToast('Accounts arrive in a later checkpoint');
	}
</script>

<header
	class="sticky top-0 z-40 flex h-16 items-center gap-4 px-4"
	style="background: rgba(10,13,17,0.9); backdrop-filter: blur(12px); border-bottom: var(--border-hairline);"
>
	<div class="flex items-center gap-2">
		<button
			type="button"
			class="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-elevated)]"
			aria-label="Open menu"
			onclick={onmenu}
		>
			<List size={20} />
		</button>
		<a href="/" class="text-lg font-bold text-[var(--color-text-primary)]">Eruki</a>
	</div>

	<div class="flex flex-1 justify-center">
		<div class="hidden w-full max-w-md md:block">
			<CommandPalette />
		</div>
		<a
			href="/search"
			class="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] md:hidden"
			aria-label="Search"
		>
			<MagnifyingGlass size={20} />
		</a>
	</div>

	<div class="flex items-center gap-2">
		<button
			type="button"
			class="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-elevated)] disabled:opacity-50"
			aria-label="Random anime"
			disabled={randomInFlight}
			onclick={handleRandom}
		>
			<Shuffle size={20} />
		</button>
		<button
			type="button"
			class="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)]"
			aria-label="Account"
			onclick={handleAvatar}
		>
			<User size={18} />
		</button>
	</div>
</header>
