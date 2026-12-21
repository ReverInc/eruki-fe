<script lang="ts">
	import { Popover } from 'bits-ui';
	import { SlidersHorizontalIcon } from 'phosphor-svelte';
	import { buttonVariants } from '#lib/components/ui/button/index.ts';
	import { Segmented } from '#lib/components/ui/segmented/index.ts';
	import { Switch } from '#lib/components/ui/switch/index.ts';
	import { getPref, setPref } from '#lib/features/watch/prefs.ts';
	import { setHideSpoilers, spoilers } from '#lib/features/watch/spoilers.svelte.ts';

	// Browser-wide defaults. Episode layout and playback options live next to the episodes and the player.
	let open = $state(false);
	let audio: 'sub' | 'dub' = $state('sub');

	$effect(() => {
		if (!open) return;
		audio = getPref('pref:category', 'sub') === 'dub' ? 'dub' : 'sub';
	});
</script>

<Popover.Root bind:open>
	<Popover.Trigger class={buttonVariants({ variant: 'icon', size: 'icon' })} aria-label="Settings">
		<SlidersHorizontalIcon aria-hidden="true" />
	</Popover.Trigger>
	<Popover.Portal>
		<Popover.Content
			sideOffset={10}
			align="end"
			collisionPadding={12}
			class="settings z-popover w-[min(320px,calc(100vw-24px))] rounded-lg bg-surface-2 p-5 shadow-float outline-none"
		>
			<h2 class="font-display text-heading">Settings</h2>
			<p class="mt-1 text-label text-ink-3">Saved in this browser.</p>

			<div class="mt-5 flex items-center justify-between gap-4">
				<span class="text-small font-medium">Audio</span>
				<Segmented
					label="Default audio"
					bind:value={audio}
					options={[
						{ value: 'sub', label: 'Sub' },
						{ value: 'dub', label: 'Dub' }
					]}
					onchange={(v) => setPref('pref:category', v)}
				/>
			</div>

			<label class="mt-4 flex min-h-11 items-center justify-between gap-4">
				<span class="text-small font-medium">
					Hide spoilers
					<span class="block text-label font-normal text-ink-3">Blurs titles, stills and summaries of episodes after your next one</span>
				</span>
				<Switch checked={spoilers.hide} onCheckedChange={setHideSpoilers} />
			</label>
		</Popover.Content>
	</Popover.Portal>
</Popover.Root>

<style>
	/* Grows from the trigger, using bits-ui's origin for the placed side, the way the
	   header search panel does, and leaves faster than it came. bits-ui keeps the
	   content mounted until the exit animation ends. */
	:global(.settings) {
		transform-origin: var(--bits-floating-transform-origin);
	}
	:global(.settings[data-state='open']) {
		animation: settings-in var(--duration-base) var(--ease-out);
	}
	:global(.settings[data-state='closed']) {
		animation: settings-out var(--duration-fast) var(--ease-out) forwards;
	}
	@keyframes settings-in {
		from {
			opacity: 0;
			transform: translateY(-6px) scale(0.985);
		}
	}
	@keyframes settings-out {
		to {
			opacity: 0;
			transform: translateY(-6px) scale(0.985);
		}
	}

	/* Reduced motion: a fade only, no scale or shift. */
	@media (prefers-reduced-motion: reduce) {
		:global(.settings[data-state='open']) {
			animation-name: settings-fade-in;
		}
		:global(.settings[data-state='closed']) {
			animation-name: settings-fade-out;
		}
	}
	@keyframes settings-fade-in {
		from {
			opacity: 0;
		}
	}
	@keyframes settings-fade-out {
		to {
			opacity: 0;
		}
	}
</style>
