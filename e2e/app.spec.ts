import { expect, test } from '@playwright/test';
import { mockTvmaze } from './tvmaze';

test.beforeEach(async ({ page }) => {
  await mockTvmaze(page);
});

test("home page lists today's schedule without news", async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Episodic: on TV today in the UK and Ireland');
  await expect(page.getByRole('heading', { name: 'Identity Crisis' })).toBeVisible();
  await expect(page.getByText('Tonight’s Headlines')).toHaveCount(0);
});

test('a chosen country is shown in its own time and remembered', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Country' }).selectOption('us');

  await expect(page).toHaveURL('/?country=us');
  await expect(page.getByText(/· Eastern time$/)).toBeVisible();
  // Sorted by when they air: 02:00 is the end of the evening, not the start.
  await expect(page.locator('main h3')).toHaveText(['Prime Time', 'After Midnight']);
  await expect(page.getByText(/^20:00 · /)).toBeVisible();

  // Coming back to the home page without a country opens on the last one picked.
  await page.goto('/');
  await expect(page.getByRole('combobox', { name: 'Country' })).toHaveValue('us');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test('search finds a show and opens it', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search for a show' }).fill('slow horses');
  await page.keyboard.press('Enter');

  await page.getByRole('link', { name: /Slow Horses/ }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Slow Horses' })).toBeVisible();
  await expect(page).toHaveURL('/shows/1');
  // A running show opens on its latest season.
  await expect(page.getByRole('button', { name: 'Season 2' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('a shared link opens the show on the season it names, and keeps it on reload', async ({
  page,
}) => {
  await page.goto('/shows/1?season=1');
  await expect(page.getByRole('heading', { name: 'Work Drinks' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Work Drinks' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Season 1' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('favourites are saved in the browser and survive a reload', async ({ page, isMobile }) => {
  await page.goto('/shows/1?season=1');
  await page.getByRole('button', { name: 'Add Work Drinks to favourites' }).click();

  await page.reload();
  await expect(
    page.getByRole('button', { name: 'Remove Work Drinks from favourites' }),
  ).toBeVisible();

  // Phones get a heart button in the header; wider screens get the nav link.
  const favouritesLink = isMobile
    ? page.getByRole('banner').getByRole('link', { name: 'Favourites, 1 saved' }).first()
    : page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /Favourites/ });
  await favouritesLink.click();

  await expect(page).toHaveURL('/favourites');
  await expect(page.getByRole('heading', { name: 'Work Drinks' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Slow Horses' })).toBeVisible();
});

test('an unknown address shows "Page not found"', async ({ page }) => {
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('a failed request shows an error with a retry button', async ({ page }) => {
  await page.route('https://api.tvmaze.com/schedule?country=GB&date=*', (route) =>
    route.fulfill({ status: 500, body: 'Error' }),
  );
  await page.goto('/');

  // The app retries three times, 1, 2 and 4 seconds apart, before giving up.
  await expect(page.getByRole('alert')).toContainText("Couldn't load today's schedule", {
    timeout: 15_000,
  });
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
});

test.describe('layout', () => {
  test('phones get a heart button and no nav links; wider screens get the nav', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main' });
    const heart = page.getByRole('link', { name: 'Favourites, 0 saved' }).first();

    if (isMobile) {
      await expect(nav).toBeHidden();
      await expect(heart).toBeVisible();
    } else {
      await expect(nav).toBeVisible();
      await expect(page.locator('a[aria-label^="Favourites,"]')).toBeHidden();
    }
  });

  test('the selected season button is scrolled into view', async ({ page }) => {
    // A running show opens on its latest season, the last button in the row.
    await page.goto('/shows/3');
    const selected = page.getByRole('button', { name: 'Season 8' });

    await expect(selected).toHaveAttribute('aria-pressed', 'true');
    await expect(selected).toBeInViewport({ ratio: 1 });
    // Only the row scrolls, not the page.
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('nothing is wider than the screen', async ({ page }) => {
    await page.goto('/shows/1');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
});
