<script lang="ts">
	import { goto } from '$app/navigation';
	import { List, MagnifyingGlass, Shuffle, User } from 'phosphor-svelte';
	import { addToast } from './toasts.svelte';

	let { onmenu }: { onmenu: () => void } = $props();

	let searchValue = $state('');
	let searchInput: HTMLInputElement | undefined = $state();

	function isTypingTarget(target: EventTarget | null): boolean {
		if (!(target instanceof HTMLElement)) return false;
		return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
	}

	function handleWindowKeydown(event: KeyboardEvent): void {
		if (isTypingTarget(event.target)) return;
		const isSlash = event.key === '/';
		const isCmdK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
		if (isSlash || isCmdK) {
			event.preventDefault();
			searchInput?.focus();
		}
	}

	function handleSearchKeydown(event: KeyboardEvent): void {
		if (event.key === 'Enter') {
			goto('/search?q=' + encodeURIComponent(searchValue));
		}
	}

	function handleRandom(): void {
		addToast('Random jump arrives with the home page checkpoint');
	}

	function handleAvatar(): void {
		addToast('Accounts arrive in a later checkpoint');
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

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
			<div class="flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-elevated)] px-3 py-2">
				<MagnifyingGlass size={16} class="shrink-0 text-[var(--color-text-muted)]" />
				<input
					bind:this={searchInput}
					bind:value={searchValue}
					type="text"
					placeholder="Search anime"
					class="min-w-0 flex-1 bg-transparent text-sm text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)]"
					onkeydown={handleSearchKeydown}
				/>
				<kbd class="shrink-0 rounded-[var(--radius-sm)] bg-[var(--color-bg-highest)] px-1.5 py-0.5 text-xs text-[var(--color-text-muted)]">
					⌘K
				</kbd>
			</div>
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
			class="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-elevated)]"
			aria-label="Random anime"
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
