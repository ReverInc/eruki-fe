<script lang="ts">
	/**
	 * The brand mark, inlined rather than loaded as an image so it inherits
	 * `currentColor` and can sit on any surface without a second asset. The same
	 * file is the favicon (`#lib/assets/eruki.svg`); this is its in-page form.
	 */
	let { size = 24, class: className = '' }: { size?: number; class?: string } = $props();
</script>

<svg
	width={size}
	height={size}
	viewBox="59 59 82 82"
	fill="currentColor"
	aria-hidden="true"
	focusable="false"
	class={className}
>
	<defs>
		<clipPath id="eruki-glyph-clip"><rect x="64" y="59" width="72" height="82" /></clipPath>
	</defs>
	<g clip-path="url(#eruki-glyph-clip)">
		<rect x="64" y="59" width="72" height="7" />
		<rect x="64" y="96.5" width="42" height="7" />
		<rect x="64" y="134" width="72" height="7" />
		<line
			x1="64"
			y1="59"
			x2="136"
			y2="141"
			stroke="currentColor"
			stroke-width="7"
			stroke-linecap="square"
		/>
	</g>
</svg>
