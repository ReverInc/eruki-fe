import { expect, test } from '@playwright/test';

// Smoke suite against the LIVE local API (dev server on :5173, API on :3000).
// Selectors are role/text based and timeouts are generous because content is
// backed by real network calls, not fixtures. Keep this suite lean: the API
// rate-limits to 60 req/min per IP, so each scenario does one navigation.

test('home renders hero, tabbed grid, and sidebar panels', async ({ page }) => {
	await page.goto('/');

	await expect(page.getByRole('link', { name: 'Watch now' }).first()).toBeVisible();

	const posterLinks = page.locator('.grid-cols-3 a');
	expect(await posterLinks.count()).toBeGreaterThanOrEqual(8);

	await expect(page.getByRole('heading', { name: 'Airing schedule' })).toBeVisible();
	const panelHeadings = page.locator('h3', {
		hasText: /Top airing|Upcoming|Just finished|Top movies/
	});
	expect(await panelHeadings.count()).toBeGreaterThanOrEqual(2);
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

test('info page shows facts card and episodes preview', async ({ page }) => {
	await page.goto('/info/1535/death-note');

	await expect(page.getByRole('heading', { name: 'DEATH NOTE', level: 1 })).toBeVisible();
	await expect(page.getByText('Status', { exact: true })).toBeVisible();

	await expect(page.getByRole('heading', { name: 'Episodes' })).toBeVisible();
	const previewLinks = page.locator('a[href^="/watch/1535"][href*="?ep="]');
	expect(await previewLinks.count()).toBeGreaterThanOrEqual(1);
});
