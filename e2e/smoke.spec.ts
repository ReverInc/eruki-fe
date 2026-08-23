import { expect, test } from '@playwright/test';

// Smoke suite against the LIVE local API (dev server on :5173, API on :3000).
// Selectors are role/text based and timeouts are generous because content is
// backed by real network calls, not fixtures.
//
// Rate limits to budget for (eruki-be docs/api.md): 300/min across /api/*,
// 120/min on /api/user/history, and ONE shared 60/min bucket covering all of
// /api/user/watchlist* and /api/user/favorites* including reads.
//
// The player is a third-party iframe. Nothing inside it can be asserted on:
// its content is another origin, its availability is not ours, and providers
// go down independently of this app. Every player assertion below is about
// OUR chrome around the iframe.

test('home renders the five sections', async ({ page }) => {
	await page.goto('/');

	await expect(page.getByRole('link', { name: 'Watch now' }).first()).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Continue watching' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Latest episodes' })).toBeVisible();
	await expect(page.getByRole('heading', { name: /^Popular this / })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Airing schedule' })).toBeVisible();
});

test('continue watching prompts anonymous visitors to sign in', async ({ page }) => {
	await page.goto('/');

	const section = page.locator('section', { hasText: 'Continue watching' });
	await expect(section.getByRole('button', { name: 'Sign in' })).toBeVisible();
});

test('latest episodes links carry an episode number', async ({ page }) => {
	await page.goto('/');

	const cards = page.locator('a[href^="/watch/"][href*="?ep="]');
	expect(await cards.count()).toBeGreaterThanOrEqual(5);
});

test('palette search navigates to the selected result', async ({ page }) => {
	await page.goto('/trending');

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

test('trending renders season tabs and info-linked cards', async ({ page }) => {
	await page.goto('/trending');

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

	// Browse is served by /api/anime/seasonal (season + year) or plain
	// trending; sort and format only exist on /api/anime/search.
	await expect(page.getByLabel('Sort')).toBeDisabled();
	await expect(page.getByLabel('Format')).toBeDisabled();
	await expect(page.getByLabel('Season')).toBeEnabled();
	await expect(page.getByLabel('Year')).toBeEnabled();

	await page.goto('/search?q=frieren');
	await expect(page.getByLabel('Sort')).toBeEnabled();
	await expect(page.getByLabel('Format')).toBeEnabled();
	await expect(page.getByLabel('Season')).toBeDisabled();
});

test('info page shows facts card and episodes preview', async ({ page }) => {
	await page.goto('/info/1535/death-note');

	await expect(page.getByRole('heading', { name: 'DEATH NOTE', level: 1 })).toBeVisible();
	await expect(page.getByText('Status', { exact: true })).toBeVisible();

	await expect(page.getByRole('heading', { name: 'Episodes' })).toBeVisible();
	const previewLinks = page.locator('a[href^="/watch/1535"][href*="?ep="]');
	expect(await previewLinks.count()).toBeGreaterThanOrEqual(1);
});
