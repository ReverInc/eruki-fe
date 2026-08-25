<script lang="ts">
	/**
	 * The build stamp, rendered identically wherever it appears (footer meta
	 * strip, drawer utility row) so it reads as one system element rather than
	 * two stray labels. Deliberately inert: no link, no tooltip, no changelog
	 * target - there is no changelog page to point at, and a dead link is worse
	 * than a static number.
	 */
</script>

<span
	class="inline-block shrink-0 rounded-[var(--radius-sm)] bg-[var(--color-bg-elevated)] px-1.5 py-0.5 font-mono text-[11px] leading-none text-[var(--color-text-muted)]"
	style="border: var(--border-hairline);"
>
	v{__APP_VERSION__}
</span>
