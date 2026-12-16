import { expect, test } from '@playwright/test';

// Smoke suite against the LIVE local API (dev server on :5173, API on :3000).
// Selectors are role/text based and timeouts are generous because content is
// backed by real network calls, not fixtures.
//
// Rate limit to budget for (eruki-be docs/api.md): 300/min across /api/*.
//
// The player is a third-party iframe. Nothing inside it can be asserted on:
// its content is another origin, its availability is not ours, and providers
// go down independently of this app. Every player assertion below is about
// OUR chrome around the iframe.

test('home renders its sections', async ({ page }) => {
	await page.goto('/');

	await expect(page.getByRole('link', { name: 'Watch now' }).first()).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Latest episodes' })).toBeVisible();
	await expect(page.getByRole('heading', { name: /^Popular this / })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Airing schedule' })).toBeVisible();
	// A fresh browser has nothing to continue, so the rail is not there at all.
	await expect(page.getByRole('heading', { name: 'Continue watching' })).toHaveCount(0);
});

test('continue watching reads unfinished history from this browser', async ({ page }) => {
	await page.goto('/');
	await page.evaluate(() => {
		const base = {
			episodeNumber: 3,
			progressSec: 300,
			durationSec: 1400,
			category: 'sub',
			watchedAt: '2026-07-01T00:00:00.000Z',
			coverImage: null
		};
		localStorage.setItem(
			'eruki:history:v1',
			JSON.stringify([
				{ ...base, animeId: 1535, title: 'Death Note', completed: false },
				{ ...base, animeId: 21, title: 'One Piece', completed: true }
			])
		);
	});
	await page.reload();

	const section = page.locator('section', { hasText: 'Continue watching' });
	await expect(section.locator('a[href^="/watch/1535/"]')).toBeVisible();
	await expect(section.locator('a[href^="/watch/21/"]')).toHaveCount(0);

	// Removing the last item hides the rail, and the removal survives a reload.
	await section.getByRole('button', { name: 'Remove Death Note from history' }).click();
	await expect(page.getByRole('heading', { name: 'Continue watching' })).toHaveCount(0);
	await page.reload();
	await expect(page.getByRole('heading', { name: 'Latest episodes' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Continue watching' })).toHaveCount(0);
});

test('history page clears this browser\'s history after confirming', async ({ page }) => {
	await page.goto('/history');
	await page.evaluate(() => {
		localStorage.setItem(
			'eruki:history:v1',
			JSON.stringify([
				{
					animeId: 1535,
					episodeNumber: 3,
					progressSec: 300,
					durationSec: 1400,
					completed: false,
					category: 'sub',
					watchedAt: '2026-07-01T00:00:00.000Z',
					title: 'Death Note',
					coverImage: null
				}
			])
		);
	});
	await page.reload();

	await expect(page.getByRole('button', { name: 'Export' })).toBeVisible();
	page.once('dialog', (dialog) => dialog.accept());
	await page.getByRole('button', { name: 'Clear history' }).click();
	await expect(page.getByText('Nothing watched yet.')).toBeVisible();
	await page.reload();
	await expect(page.getByText('Nothing watched yet.')).toBeVisible();
});

test('latest episodes links carry an episode number', async ({ page }) => {
	await page.goto('/');

	const cards = page.locator('a[href^="/watch/"][href*="?ep="]');
	expect(await cards.count()).toBeGreaterThanOrEqual(5);
});

test('palette search navigates to the selected result', async ({ page }) => {
	await page.goto('/seasonal');

	const input = page.getByPlaceholder('Search anime');
	const listbox = page.locator('#palette-listbox');

	// Right after navigation the client bundle may still be hydrating, so the
	// first fill()'s input event can land before Svelte's handler is wired up.
	// Retry the fill until the dropdown actually opens.
	await expect(async () => {
		await input.fill('frieren');
		await expect(listbox.getByRole('option').first()).toBeVisible({ timeout: 2_000 });
	}).toPass({ timeout: 15_000 });

	await input.press('ArrowDown');
	await input.press('Enter');

	await expect(page).toHaveURL(/\/watch\/154587\//, { timeout: 10_000 });
});

test('watch deep-link opens the requested episode', async ({ page }) => {
	await page.goto('/watch/1535/death-note?ep=2');

	await expect(page.getByRole('heading', { name: /^2\.\s*Confrontation/ })).toBeVisible({
		timeout: 15_000
	});

	const currentRow = page.getByRole('button', { name: /^Episode 2:/ });
	await expect(currentRow).toBeVisible();
	await expect(currentRow).toHaveAttribute('aria-current', 'true');
	await expect(currentRow.getByText('Now playing')).toBeVisible();
});

test('player mounts a sandboxed iframe and lists servers', async ({ page }) => {
	await page.goto('/watch/1535/death-note?ep=2');

	const player = page.locator('div[aria-label="Video player"]');
	await expect(player).toBeVisible();

	const frame = player.locator('iframe');
	await expect(frame).toBeVisible({ timeout: 15_000 });

	// The sandbox is a security boundary, not a detail: without it a provider
	// can open popups and navigate the top-level page, which one of them did.
	// allow-same-origin is required for event.origin to resolve to the real
	// provider domain, which the postMessage origin check depends on.
	await expect(frame).toHaveAttribute('sandbox', 'allow-scripts allow-same-origin');

	// Pinned because it looks like a hardening knob and is not one: megaplay makes
	// no getSources call at all without a Referer, so 'no-referrer' silently turns
	// the primary server into a dead one. See the comment in EmbedPlayer.svelte.
	await expect(frame).toHaveAttribute('referrerpolicy', 'strict-origin-when-cross-origin');

	const serverButtons = page.locator('button[aria-pressed]', { hasText: /Primary|Server \d|No ads/ });
	expect(await serverButtons.count()).toBeGreaterThanOrEqual(2);
	await expect(page.getByRole('button', { name: 'Report' })).toBeVisible();
});

test('switching server remounts the iframe on the same episode', async ({ page }) => {
	await page.goto('/watch/1535/death-note?ep=2');

	const frame = page.locator('div[aria-label="Video player"] iframe');
	await expect(frame).toBeVisible({ timeout: 15_000 });
	const firstSrc = await frame.getAttribute('src');

	const second = page.locator('button[aria-pressed]', { hasText: /Server 2/ });
	test.skip((await second.count()) === 0, 'only one server available');
	await second.click();

	await expect.poll(() => frame.getAttribute('src')).not.toBe(firstSrc);
	// Same episode, different provider.
	await expect(page).toHaveURL(/[?&]ep=2/);
});

test('theater mode toggles from our own chrome', async ({ page }) => {
	await page.goto('/watch/1535/death-note?ep=2');

	const theaterButton = page.locator('button[aria-label="Theater mode"]');
	await expect(theaterButton).toBeVisible({ timeout: 15_000 });

	await theaterButton.click();
	await expect.poll(() => page.evaluate(() => document.body.dataset.theater)).toBe('true');

	// Theater turns the player into a fixed overlay that covers the toolbar the
	// toggle lives in, so exiting has to be reachable from inside the overlay.
	await page.getByRole('button', { name: 'Exit theater mode' }).click();
	await expect.poll(() => page.evaluate(() => document.body.dataset.theater)).toBe('false');

	await theaterButton.click();
	await expect.poll(() => page.evaluate(() => document.body.dataset.theater)).toBe('true');
	await page.keyboard.press('Escape');
	await expect.poll(() => page.evaluate(() => document.body.dataset.theater)).toBe('false');
});

test('seasonal renders season tabs and info-linked cards', async ({ page }) => {
	await page.goto('/seasonal');

	for (const season of ['Winter', 'Spring', 'Summer', 'Fall']) {
		await expect(page.getByRole('link', { name: season })).toBeVisible();
	}

	const infoLinks = page.locator('a[href^="/info/"]');
	expect(await infoLinks.count()).toBeGreaterThanOrEqual(1);
});

test('schedule renders day tabs and at least one watch link', async ({ page }) => {
	await page.goto('/schedule');

	const dayButtons = page.locator('button', { hasText: /^(Sun|Mon|Tue|Wed|Thu|Fri|Sat)/ });
	await expect(dayButtons).toHaveCount(7);

	const watchLinks = page.locator('a[href^="/watch/"][href*="?ep="]');
	expect(await watchLinks.count()).toBeGreaterThanOrEqual(1);
});

test('search browse mode disables the filters it cannot honour', async ({ page }) => {
	await page.goto('/search');

	// Browse is served by /api/anime/seasonal (season + year) or plain trending;
	// sort only exists on /api/anime/search. There is deliberately no Format
	// control: the platform serves format: TV only and 400s on anything else.
	await expect(page.getByLabel('Sort')).toBeDisabled();
	await expect(page.getByLabel('Season')).toBeEnabled();
	await expect(page.getByLabel('Year')).toBeEnabled();
	await expect(page.getByLabel('Format')).toHaveCount(0);

	await page.goto('/search?q=frieren');
	await expect(page.getByLabel('Sort')).toBeEnabled();
	await expect(page.getByLabel('Season')).toBeDisabled();
});

test('info page shows facts card and the episodes tab', async ({ page }) => {
	await page.goto('/info/1535/death-note');

	await expect(page.getByRole('heading', { name: 'DEATH NOTE', level: 1 })).toBeVisible();

	// The facts card carries only what the chips beside the title cannot; status,
	// format, season and episode count live up there and are deliberately not
	// repeated here.
	await expect(page.getByText('Duration', { exact: true })).toBeVisible();
	await expect(page.getByText('Studios', { exact: true })).toBeVisible();
	await expect(page.getByText('Status', { exact: true })).toHaveCount(0);

	// Episodes are a tab, and the list only exists once that tab is selected.
	const episodesTab = page.getByRole('tab', { name: 'Episodes' });
	await expect(episodesTab).toHaveAttribute('aria-selected', 'false');

	// The tab ships server-rendered, so a click can land before Svelte has wired
	// its handler. Retry until the selection actually flips, as the palette test
	// above does for the same reason.
	await expect(async () => {
		await episodesTab.click();
		await expect(episodesTab).toHaveAttribute('aria-selected', 'true', { timeout: 2_000 });
	}).toPass({ timeout: 15_000 });

	const episodeLinks = page.locator('a[href^="/watch/1535"][href*="?ep="]');
	expect(await episodeLinks.count()).toBeGreaterThanOrEqual(1);
});

test('a missing title gets a real error page, not the framework default', async ({ page }) => {
	const response = await page.goto('/info/999999999/nope');
	expect(response?.status()).toBe(404);

	await expect(page.getByRole('heading', { name: 'We could not find that' })).toBeVisible();
	// 404 is a routine state under TV-only enforcement, so the copy has to name
	// that possibility rather than only "page missing".
	await expect(page.getByText('not a TV series')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Back to home' })).toBeVisible();
	// The shell stays: an error page that loses the nav is a dead end.
	await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
});

test('shared links carry a real preview card', async ({ page }) => {
	await page.goto('/info/1535/death-note');

	const content = (selector: string) =>
		page.locator(selector).first().getAttribute('content');

	// Playwright's accessible-name matching is case-insensitive, so the h1 test
	// above passes for either casing; the meta tag is the exact string.
	expect(await content('meta[property="og:title"]')).toMatch(/death note \| Eruki/i);
	expect(await content('meta[property="og:image"]')).toMatch(/^https:\/\//);
	expect(await content('meta[name="description"]')).not.toBe('');
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
		'href',
		/\/info\/1535\/death-note$/
	);

	// Per-browser routes stay out of the index.
	await page.goto('/history');
	await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});
