<script lang="ts">
	import { env } from '$env/dynamic/public';
	import { ApiError } from '$lib/api/client';
	import { getAuthProviders, signIn, signUp } from '$lib/api/endpoints/auth';
	import { addToast } from '$lib/ui/toasts.svelte';
	import { authModalOpen, checkSession } from './session.svelte';

	type Tab = 'signin' | 'signup';
	type Providers = { google: boolean; discord: boolean };

	let tab: Tab = $state('signin');
	let email = $state('');
	let password = $state('');
	let name = $state('');
	let submitting = $state(false);
	let errorMessage: string | null = $state(null);
	let providers: Providers | null = $state(null);

	let panel: HTMLElement | undefined = $state();
	let previouslyFocused: HTMLElement | null = null;

	const inputClass =
		'rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2.5 py-2 text-sm text-[var(--color-text-primary)]';

	function selectTab(next: Tab): void {
		tab = next;
		errorMessage = null;
	}

	function tabClass(active: boolean): string {
		const base = 'rounded-[var(--radius-md)] px-3 py-1.5 text-[13px] font-bold uppercase transition';
		return active
			? `${base} bg-[var(--color-accent-10)] text-[var(--color-accent)]`
			: `${base} text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-elevated)]`;
	}

	function close(): void {
		authModalOpen.value = false;
		errorMessage = null;
		email = '';
		password = '';
		name = '';
	}

	async function loadProviders(): Promise<void> {
		try {
			const ctx = { fetch: window.fetch };
			providers = await getAuthProviders(ctx);
		} catch {
			providers = { google: false, discord: false };
		}
	}

	async function handleSubmit(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		if (submitting) return;
		errorMessage = null;
		submitting = true;
		try {
			const ctx = { fetch: window.fetch };
			if (tab === 'signin') {
				await signIn(ctx, email, password);
			} else {
				await signUp(ctx, email, password, name);
			}
			await checkSession();
			close();
			addToast(tab === 'signin' ? 'Welcome back' : 'Account created', 'success');
		} catch (err) {
			if (err instanceof ApiError) {
				const body = err.body as { message?: string } | null;
				errorMessage = body?.message ?? 'Something went wrong';
			} else {
				addToast('Network error, try again', 'error');
			}
		} finally {
			submitting = false;
		}
	}

	function handleOAuth(provider: 'google' | 'discord'): void {
		const base = env.PUBLIC_API_BASE ?? 'http://localhost:3000';
		const callbackURL = encodeURIComponent(window.location.origin);
		window.location.href = `${base}/api/auth/sign-in/social?provider=${provider}&callbackURL=${callbackURL}`;
	}

	function handleKeydown(event: KeyboardEvent): void {
		if (authModalOpen.value && event.key === 'Escape') {
			close();
		}
	}

	$effect(() => {
		if (authModalOpen.value) {
			previouslyFocused = document.activeElement as HTMLElement | null;
			panel?.focus();
			if (providers === null) {
				void loadProviders();
			}
		} else {
			previouslyFocused?.focus();
		}
	});
</script>

<svelte:window onkeydown={handleKeydown} />

{#if authModalOpen.value}
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -- backdrop close is a mouse-only affordance; keyboard users close via Esc (handled above) -->
	<div
		class="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
		onclick={(e) => { if (e.target === e.currentTarget) close(); }}
	>
		<div
			bind:this={panel}
			tabindex="-1"
			role="dialog"
			aria-modal="true"
			aria-label={tab === 'signin' ? 'Sign in' : 'Create account'}
			class="w-full max-w-sm rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-5"
			style="border: var(--border-hairline); box-shadow: var(--shadow-card);"
		>
			<div class="flex gap-1">
				<button type="button" class={tabClass(tab === 'signin')} onclick={() => selectTab('signin')}>
					Sign in
				</button>
				<button type="button" class={tabClass(tab === 'signup')} onclick={() => selectTab('signup')}>
					Create account
				</button>
			</div>

			<form class="mt-4 flex flex-col gap-3" onsubmit={handleSubmit}>
				{#if tab === 'signup'}
					<label class="flex flex-col gap-1 text-xs text-[var(--color-text-muted)]">
						Name
						<input
							type="text"
							bind:value={name}
							required
							minlength="2"
							autocomplete="name"
							class={inputClass}
							style="border: var(--border-strong);"
						/>
					</label>
				{/if}
				<label class="flex flex-col gap-1 text-xs text-[var(--color-text-muted)]">
					Email
					<input
						type="email"
						bind:value={email}
						required
						autocomplete="email"
						class={inputClass}
						style="border: var(--border-strong);"
					/>
				</label>
				<label class="flex flex-col gap-1 text-xs text-[var(--color-text-muted)]">
					Password
					<input
						type="password"
						bind:value={password}
						required
						minlength="8"
						autocomplete={tab === 'signin' ? 'current-password' : 'new-password'}
						class={inputClass}
						style="border: var(--border-strong);"
					/>
				</label>

				{#if errorMessage}
					<p
						class="rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-3 py-2 text-xs text-[var(--color-text-primary)]"
						style="border-left: 3px solid var(--color-status-dropped);"
					>
						{errorMessage}
					</p>
				{/if}

				<button
					type="submit"
					disabled={submitting}
					class="mt-1 flex h-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-accent)] text-sm font-semibold text-[var(--color-on-accent)] transition hover:opacity-90 disabled:opacity-50"
				>
					{submitting ? 'Please wait' : tab === 'signin' ? 'Sign in' : 'Create account'}
				</button>
			</form>

			{#if providers?.google || providers?.discord}
				<div class="my-3" style="border-top: var(--border-hairline);"></div>
				<div class="flex flex-col gap-2">
					{#if providers.google}
						<button
							type="button"
							class="flex h-10 w-full items-center justify-center rounded-[var(--radius-md)] text-sm font-semibold text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-elevated)]"
							style="border: var(--border-strong);"
							onclick={() => handleOAuth('google')}
						>
							Continue with Google
						</button>
					{/if}
					{#if providers.discord}
						<button
							type="button"
							class="flex h-10 w-full items-center justify-center rounded-[var(--radius-md)] text-sm font-semibold text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-elevated)]"
							style="border: var(--border-strong);"
							onclick={() => handleOAuth('discord')}
						>
							Continue with Discord
						</button>
					{/if}
				</div>
			{/if}
		</div>
	</div>
{/if}
