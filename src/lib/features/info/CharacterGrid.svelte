<script lang="ts">
	import type { Character } from '$lib/api/schemas/anime';

	/**
	 * `characters[]` ships in the detail payload and was never rendered. There
	 * is no pagination endpoint for it, so the payload is the whole list and a
	 * "show all" expander reveals what is already downloaded rather than
	 * fetching more.
	 *
	 * `voiceActor` carries no language field, so no language is labelled - a
	 * "Japanese" label under every VA would be invented.
	 */
	let { characters }: { characters: Character[] } = $props();

	const INITIAL = 8;
	let expanded = $state(false);
	const visible = $derived(expanded ? characters : characters.slice(0, INITIAL));

	function humanizeRole(role: string): string {
		if (!role) return '';
		return role.charAt(0) + role.slice(1).toLowerCase();
	}
</script>

{#if characters.length > 0}
	<div class="flex flex-col gap-3">
		<div class="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
			{#each visible as character (character.id)}
				<div
					class="flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] p-2"
					style="border: var(--border-hairline);"
				>
					<div
						class="h-14 w-11 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)]"
					>
						{#if character.image}
							<img
								src={character.image}
								alt=""
								aria-hidden="true"
								loading="lazy"
								referrerpolicy="no-referrer"
								class="h-full w-full object-cover"
							/>
						{/if}
					</div>
					<div class="flex min-w-0 flex-1 flex-col gap-0.5">
						<span class="line-clamp-1 text-[13px] font-semibold text-[var(--color-text-primary)]">
							{character.name}
						</span>
						<span class="text-[11px] uppercase tracking-[0.06em] text-[var(--color-text-muted)]">
							{humanizeRole(character.role)}
						</span>
					</div>
					{#if character.voiceActor}
						<div class="flex min-w-0 shrink-0 items-center gap-2">
							<span
								class="line-clamp-1 max-w-[120px] text-right text-[11px] text-[var(--color-text-secondary)]"
							>
								{character.voiceActor.name}
							</span>
							<div
								class="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-[var(--color-bg-elevated)]"
							>
								{#if character.voiceActor.image}
									<img
										src={character.voiceActor.image}
										alt=""
										aria-hidden="true"
										loading="lazy"
										referrerpolicy="no-referrer"
										class="h-full w-full object-cover"
									/>
								{/if}
							</div>
						</div>
					{/if}
				</div>
			{/each}
		</div>

		{#if characters.length > INITIAL}
			<button
				type="button"
				class="self-start text-[13px] text-[var(--color-accent)] hover:underline"
				onclick={() => (expanded = !expanded)}
			>
				{expanded ? 'Show fewer' : `Show all ${characters.length}`}
			</button>
		{/if}
	</div>
{/if}
