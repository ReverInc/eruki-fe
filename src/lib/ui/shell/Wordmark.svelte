<script lang="ts">
	// "eruki" in Figtree 800, outlined so the spacing and the dot stay exact at any size:
	// tracking -0.035em, r and u kerned 0.015em closer, then a blue dot half the x-height, slanted 12° like before.
	// Height is the drawn height in px; the width follows.
	let { height = 21, class: className }: { height?: number; class?: string } = $props();
</script>

<svg
	class={['block w-auto flex-none', className]}
	style:height="{height}px"
	viewBox="1 -75.5 250.6 78.2"
	aria-hidden="true"
	focusable="false"
>
	<path fill="currentColor" d="M29.1 1.2Q21.3 1.2 15.3 -2.1Q9.3 -5.5 5.9 -11.3Q2.5 -17.2 2.5 -25Q2.5 -32.8 5.9 -38.7Q9.3 -44.6 15.4 -47.9Q21.4 -51.2 29.2 -51.2Q36.4 -51.2 42.1 -47.8Q47.8 -44.4 51.2 -37.7Q54.5 -31 54.5 -21H18.7Q19.2 -16.7 22.2 -14.1Q25.2 -11.6 29.5 -11.6Q33.2 -11.6 35.7 -13.2Q38.2 -14.9 39.2 -17.4L53.1 -12.7Q51.1 -8 47.5 -4.8Q43.8 -1.8 39.1 -0.3Q34.4 1.2 29.1 1.2ZM19.1 -31.4H38.2Q37.8 -34.4 36.3 -36.1Q34.8 -37.9 32.8 -38.6Q30.8 -39.4 28.8 -39.4Q26.9 -39.4 24.8 -38.7Q22.7 -37.9 21.1 -36.1Q19.6 -34.4 19.1 -31.4ZM57.6 0V-50H73.2V-40.7Q76.3 -45.4 81.1 -47.8Q85.9 -50.2 90.9 -50.2V-35Q86.3 -35 82.2 -34Q78.2 -33 75.7 -31Q73.2 -28.9 73.2 -25.7V0H57.6ZM110 1.2Q104 1.2 99.9 -1.2Q95.8 -3.7 93.8 -8.7Q91.7 -13.7 91.7 -21.5V-50H107.3V-24.4Q107.3 -20.5 108.2 -18.1Q109.1 -15.7 110.8 -14.6Q112.5 -13.5 114.8 -13.4Q119.3 -13.4 121.6 -15.9Q123.9 -18.5 123.9 -23.6V-50H139.5V0H124.8L124.2 -6.4Q121.8 -2.8 118.1 -0.8Q114.5 1.2 110 1.2ZM146.2 0V-70H161.8V-33.2L176.9 -50H195.2L176.3 -28.4L196.5 0H178.4L166.4 -17.1L161.8 -12V0H146.2ZM199.8 0V-50H215.4V0H199.8ZM207.6 -56.4Q204.1 -56.4 201.4 -59.1Q198.8 -61.7 198.8 -65.2Q198.8 -68.9 201.4 -71.4Q204.1 -74 207.6 -74Q211.2 -74 213.8 -71.4Q216.4 -68.9 216.4 -65.2Q216.4 -61.7 213.8 -59.1Q211.2 -56.4 207.6 -56.4Z" />
	<rect
		x="222.4"
		y="-25"
		width="25"
		height="25"
		rx="5.5"
		fill="var(--color-accent)"
		transform="translate(0 -12.5) skewX(-12) translate(0 12.5)"
	/>
</svg>
