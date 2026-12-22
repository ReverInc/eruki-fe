import { expect, test } from '@playwright/test';

// Smoke suite against a real API, not fixtures. The dev server on :5173 uses
// the API set in cloudflare.config.ts unless PUBLIC_API_BASE is set in the
// shell. Selectors are role/text based and timeouts are generous because
// content is backed by real network calls.
//
// Rate limit to budget for (eruki-be docs/api.md): 300/min across /api/*.
//
// The player is a third-party iframe. Nothing inside it can be asserted on:
// its content is another origin, its availability is not ours, and providers
// go down independently of this app. Every player assertion below is about
// OUR chrome around the iframe.

test('home renders its sections', async ({ page }) => {
	await page.goto('/');

	await expect(page.getByRole('link', { name: /^(Watch Ep 1|Continue Ep \d+)$/ }).first()).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Latest episodes' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Popular this season' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Airing next' })).toBeVisible();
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
				{ ...base, animeId: 1, title: 'Cowboy Bebop', episodeNumber: 26, completed: true }
			])
		);
	});
	await page.reload();

	const section = page.locator('section', { hasText: 'Continue watching' });
	await expect(section.locator('a[href^="/watch/1535/"]')).toBeVisible();
	// Watched to its last episode, with no next season.
	await expect(section.locator('a[href^="/watch/1/"]')).toHaveCount(0);

	// Removing the last item hides the rail, and the removal survives a reload.
	await section.getByRole('button', { name: 'Remove Death Note from Continue watching' }).click();
	await expect(page.getByRole('heading', { name: 'Continue watching' })).toHaveCount(0);
	await page.reload();
	await expect(page.getByRole('heading', { name: 'Latest episodes' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Continue watching' })).toHaveCount(0);
});

test('old /history links land on the library', async ({ page }) => {
	await page.goto('/history');
	await expect(page).toHaveURL(/\/library$/);
});

test('library clears this browser\'s history after confirming', async ({ page }) => {
	await page.goto('/library');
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

	await expect(page.getByRole('link', { name: 'Continue Death Note, episode 3' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Export' })).toBeVisible();
	await page.getByRole('button', { name: 'Clear history' }).click();
	await expect(page.getByText('Nothing watched yet', { exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Undo' }).click();
	await expect(page.getByRole('link', { name: 'Continue Death Note, episode 3' })).toBeVisible();
	await page.getByRole('button', { name: 'Clear history' }).click();
	await expect(page.getByText('Nothing watched yet', { exact: true })).toBeVisible();
	await page.reload();
	await expect(page.getByText('Nothing watched yet', { exact: true })).toBeVisible();
});

test('latest episodes links carry an episode number', async ({ page }) => {
	await page.goto('/');

	const cards = page.locator('a[href^="/watch/"][href*="?ep="]');
	expect(await cards.count()).toBeGreaterThanOrEqual(5);
});

test('header search opens the selected title', async ({ page }) => {
	await page.goto('/seasonal');

	const input = page.getByRole('combobox', { name: 'Search anime' });
	const listbox = page.getByRole('listbox', { name: 'Suggestions' });

	// Right after navigation the client bundle may still be hydrating, so the
	// first fill()'s input event can land before Svelte's handler is wired up.
	// Retry the fill until the dropdown actually opens.
	await expect(async () => {
		await input.fill('frieren');
		await expect(listbox.getByRole('option').first()).toBeVisible({ timeout: 2_000 });
	}).toPass({ timeout: 15_000 });

	await input.press('ArrowDown');
	await input.press('Enter');

	await expect(page).toHaveURL(/\/info\/154587\//, { timeout: 10_000 });
});

test('watch deep-link opens the requested episode', async ({ page }) => {
	await page.goto('/watch/1535/death-note?ep=2');

	await expect(page.getByRole('heading', { name: 'Death Note', level: 1 })).toBeVisible({
		timeout: 15_000
	});

	const currentRow = page.getByRole('complementary', { name: 'Episodes' }).locator('a[aria-current="true"]');
	await expect(currentRow).toHaveCount(1);
	await expect(currentRow).toHaveAttribute('href', /[?&]ep=2$/);
	await expect(currentRow).toContainText('Confrontation');
});

test('player mounts a locked-down iframe and lists servers', async ({ page }) => {
	await page.goto('/watch/1535/death-note?ep=2');

	const player = page.getByRole('region', { name: 'Video player, episode 2' });
	await expect(player).toBeVisible();

	const frame = player.locator('iframe');
	await expect(frame).toBeVisible({ timeout: 15_000 });

	// The sandbox is a security boundary, not a detail: without it a provider
	// can open popups and navigate the top-level page, which one of them did.
	// allow-same-origin is required for event.origin to resolve to the real
	// provider domain, which the postMessage origin check depends on. A server
	// that refuses sandboxed frames is mounted with no sandbox at all, never a
	// looser one.
	const sandbox = await frame.getAttribute('sandbox');
	expect([null, 'allow-scripts allow-same-origin']).toContain(sandbox);

	// Pinned because it looks like a hardening knob and is not one: megaplay makes
	// no getSources call at all without a Referer, so 'no-referrer' silently turns
	// the primary server into a dead one. See the comment in EmbedPlayer.svelte.
	await expect(frame).toHaveAttribute('referrerpolicy', 'strict-origin-when-cross-origin');

	await page.getByRole('button', { name: 'Playback', exact: true }).click();
	expect(await page.locator('#playback select option').count()).toBeGreaterThanOrEqual(1);
	await expect(page.getByRole('button', { name: 'Report this server' })).toBeVisible();
});

test('switching server remounts the iframe on the same episode', async ({ page }) => {
	await page.goto('/watch/1535/death-note?ep=2');

	const frame = page.getByRole('region', { name: 'Video player, episode 2' }).locator('iframe');
	await expect(frame).toBeVisible({ timeout: 15_000 });
	const firstSrc = await frame.getAttribute('src');

	await page.getByRole('button', { name: 'Playback', exact: true }).click();
	const servers = page.locator('#playback select');
	test.skip((await servers.locator('option').count()) < 2, 'only one server available');
	await servers.selectOption({ index: 1 });

	await expect.poll(() => frame.getAttribute('src')).not.toBe(firstSrc);
	// Same episode, different provider.
	await expect(page).toHaveURL(/[?&]ep=2/);
});

test('theater mode toggles from our own chrome', async ({ page }) => {
	// At this size the theater player reaches the top of the viewport, where the
	// fixed site header sits, so a covered exit button fails the click below.
	await page.setViewportSize({ width: 1280, height: 720 });
	await page.goto('/watch/1535/death-note?ep=2');

	const theaterButton = page.locator('button[aria-label="Theater mode"]');
	const theater = () => page.evaluate(() => document.body.dataset.theater);
	await expect(theaterButton).toBeVisible({ timeout: 15_000 });

	// The button is server-rendered, so a click before hydration does nothing.
	// Click only while theater mode is off, so a retry can't toggle it back.
	await expect(async () => {
		if ((await theater()) !== 'true') await theaterButton.click();
		expect(await theater()).toBe('true');
	}).toPass({ timeout: 15_000 });

	// Theater turns the player into a fixed overlay that covers the toolbar the
	// toggle lives in, so exiting has to be reachable from inside the overlay.
	await page.getByRole('button', { name: 'Exit theater mode' }).click({ timeout: 5_000 });
	await expect.poll(theater).toBe('false');

	await theaterButton.click();
	await expect.poll(theater).toBe('true');
	await page.keyboard.press('Escape');
	await expect.poll(theater).toBe('false');
});

test('seasonal renders season tabs and info-linked cards', async ({ page }) => {
	await page.goto('/seasonal');

	const seasons = page.getByRole('navigation', { name: 'Season' });
	for (const season of ['Winter', 'Spring', 'Summer', 'Fall']) {
		await expect(seasons.getByRole('link', { name: season, exact: true })).toBeVisible();
	}

	const infoLinks = page.locator('a[href^="/info/"]');
	expect(await infoLinks.count()).toBeGreaterThanOrEqual(1);
});

test('schedule renders a week of days and switches between them', async ({ page }) => {
	await page.goto('/schedule');

	const days = page.getByRole('navigation', { name: 'Day' }).getByRole('link');
	await expect(days).toHaveCount(7);
	await expect(page.locator('#day-title')).toBeVisible({ timeout: 15_000 });

	const first = days.first();
	await first.click();
	await expect(page).toHaveURL(/[?&]d=\d{4}-\d{2}-\d{2}/);
	await expect(first).toHaveAttribute('aria-current', 'date');
});

test('search offers sorting only for a query', async ({ page }) => {
	// Browse is served by plain trending, which takes no sort; only
	// /api/anime/search does.
	await page.goto('/search');
	await expect(page.getByRole('heading', { name: 'Find a title', level: 1 })).toBeVisible();
	await expect(page.getByRole('group', { name: 'Sort results' })).toHaveCount(0);

	await page.goto('/search?q=frieren');
	const sort = page.getByRole('group', { name: 'Sort results' });
	await expect(sort).toBeVisible();
	await expect(sort.getByRole('radio', { name: 'Best match' })).toHaveAttribute('aria-checked', 'true');
});

test('info page shows key facts, more details and the episode list', async ({ page }) => {
	await page.goto('/info/1535/death-note');

	await expect(page.getByRole('heading', { name: 'Death Note', level: 1 })).toBeVisible();
	await expect(page.locator('dt', { hasText: /^Studio$/ })).toBeVisible();
	await expect(page.locator('dt', { hasText: /^Episodes$/ })).toBeVisible();

	// Secondary facts sit in a closed disclosure.
	const details = page.getByText('Episode length', { exact: true });
	await expect(details).toBeHidden();
	await page.getByText('More details', { exact: true }).click();
	await expect(details).toBeVisible();

	await expect(page.getByRole('heading', { name: 'Episodes', level: 2 })).toBeVisible();
	const episodeLinks = page.locator('a[href^="/watch/1535"][href*="?ep="]');
	await expect(episodeLinks.first()).toBeVisible({ timeout: 15_000 });
});

test('a missing title gets a real error page, not the framework default', async ({ page }) => {
	const response = await page.goto('/info/999999999/nope');
	expect(response?.status()).toBe(404);

	await expect(page.getByRole('heading', { name: 'We couldn’t find that page' })).toBeVisible();
	// 404 is a routine state under TV-only enforcement, so the copy has to name
	// that possibility rather than only "page missing".
	await expect(page.getByText('isn’t a TV series')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Back to home' })).toBeVisible();
	// The shell stays: an error page that loses the nav is a dead end.
	await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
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
	await page.goto('/library');
	await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('a title page names one canonical address whatever the slug', async ({ page }) => {
	// Continue cards slug the English title, the episode list the romaji one;
	// both must point search engines at the same address.
	await page.goto('/info/1535/some-other-slug');
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/info\/1535\/death-note$/);
	await page.goto('/watch/1535?ep=2');
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/watch\/1535\/death-note$/);
});
