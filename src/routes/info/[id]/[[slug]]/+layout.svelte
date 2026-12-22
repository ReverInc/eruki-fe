<script lang="ts">
	import { page } from '$app/state';

	let { children } = $props();
</script>

<!-- One title page opens another through Related. Without the key the page is
     reused, and its history, trailer and open sections carry over from the last title. -->
{#key page.params.id}
	{@render children()}
{/key}
