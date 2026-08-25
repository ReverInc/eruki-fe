<script lang="ts">
	import { ApiError, errorMessage as readErrorMessage } from '$lib/api/client';
	import { signIn, signUp } from '$lib/api/endpoints/auth';
	import { addToast } from '$lib/ui/toasts.svelte';
	import { authModalOpen, checkSession } from './session.svelte';

	type Tab = 'signin' | 'signup';

	let tab: Tab = $state('signin');
	let email = $state('');
	let password = $state('');
	let name = $state('');
	let submitting = $state(false);
	let errorMessage: string | null = $state(null);

	let panel: HTMLElement | undefined = $state();
	let previouslyFocused: HTMLElement | null = null;

	const inputClass =
		'rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-2.5 py-2 text-sm text-[var(--color-text-primary)] transition-colors duration-[var(--transition-fast)] focus:bg-[var(--color-bg-highest)] focus:ring-1 focus:ring-[rgba(245,247,250,0.45)]';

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
				// Two dialects reach here. better-auth answers its own flat
				// `{ message, code }` (verified live: 401 INVALID_EMAIL_OR_PASSWORD,
				// 400 PASSWORD_TOO_SHORT), while the shared /api/* middleware in
				// front of it answers the `{ error: { code, message } }` envelope -
				// a 429 RATE_LIMITED on a sign-in attempt takes that path. Reading
				// only the top-level `message` reduced every enveloped failure to
				// "Something went wrong".
				errorMessage = readErrorMessage(err.body, 'Something went wrong');
			} else {
				addToast('Network error, try again', 'error');
			}
		} finally {
			submitting = false;
		}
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
		</div>
	</div>
{/if}
