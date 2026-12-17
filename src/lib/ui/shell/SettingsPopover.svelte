<script lang="ts">
	import { Popover } from 'bits-ui';
	import { SlidersHorizontalIcon } from 'phosphor-svelte';
	import { buttonVariants } from '#lib/components/ui/button/index.ts';
	import { Segmented } from '#lib/components/ui/segmented/index.ts';
	import { Switch } from '#lib/components/ui/switch/index.ts';
	import { getPref, setPref } from '#lib/features/watch/prefs.ts';

	// Browser-wide defaults. Episode layout and playback options live next to the episodes and the player.
	let open = $state(false);
	let audio: 'sub' | 'dub' = $state('sub');
	let spoilers = $state(true);

	$effect(() => {
		if (!open) return;
		audio = getPref('pref:category', 'sub') === 'dub' ? 'dub' : 'sub';
		spoilers = getPref('pref:spoilers', 'on') === 'on';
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
			<h2 class="font-display text-heading font-bold">Settings</h2>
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
					<span class="block text-label font-normal text-ink-3">Blurs episode titles ahead of where you are</span>
				</span>
				<Switch
					bind:checked={spoilers}
					onCheckedChange={(on) => setPref('pref:spoilers', on ? 'on' : 'off')}
				/>
			</label>
		</Popover.Content>
	</Popover.Portal>
</Popover.Root>

<style>
	:global(.settings[data-state='open']) {
		animation: settings-in var(--duration-base) var(--ease-out);
	}
	@keyframes settings-in {
		from {
			opacity: 0;
			transform: translateY(-6px) scale(0.985);
		}
	}
</style>
