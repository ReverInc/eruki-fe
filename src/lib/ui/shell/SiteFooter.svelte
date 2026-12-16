<script lang="ts">
	// One quiet line: who the data comes from and that Eruki hosts nothing.
	const year = new Date().getFullYear();
</script>

<footer class="border-t border-line">
	<div class="wrap flex flex-wrap items-center gap-x-8 gap-y-3 py-8 text-small text-ink-3">
		<a href="/" class="wordmark text-[18px]! text-ink-2" aria-label="Eruki home"><i aria-hidden="true"></i>eruki</a>
		<span>Data from AniList and Jikan. Eruki hosts no video files.</span>
		<span class="num ml-auto">© {year} · v{__APP_VERSION__}{__APP_COMMIT__ && ` · ${__APP_COMMIT__}`}</span>
	</div>
</footer>
