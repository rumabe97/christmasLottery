import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { feedIs, holding } from './support';

// The language and theme menus in the header (project 002, US2). The theme is read from <html>,
// where the inline script in <head> and the theme hook both put it.

const THEME_KEY = 'christmas-lottery:theme:v1';

async function chooseTheme(page: Page, name: string): Promise<void> {
  const radio = page.getByRole('radio', { name });
  // A radio checked before hydration is set back to the stored choice when React takes over:
  // the button states aria-expanded only once the page has hydrated.
  await expect(page.getByRole('button', { name: /^Tema/u })).toHaveAttribute('aria-expanded', /^(true|false)$/u);
  // A popover stays open after a choice, and its button would close it.
  if (!(await radio.isVisible())) await page.getByRole('button', { name: /^Tema/u }).click();
  await radio.check();
}

/** Opens the language menu and follows the link to Galego. */
async function goToGalego(page: Page): Promise<void> {
  await page.getByRole('button', { name: /^Idioma/u }).click();
  await page.getByRole('link', { name: 'Galego' }).click();
  await expect(page).toHaveURL(/\/gl$/u);
  await expect(page.locator('html')).toHaveAttribute('lang', 'gl');
}

/**
 * The scheme the page really paints in: a probe whose colour depends on the used colour scheme.
 * The root's own color-scheme is "light dark" whenever nothing forces one, so it cannot say.
 */
const paintedScheme = (page: Page): Promise<'light' | 'dark'> =>
  page.evaluate(() => {
    const probe = document.createElement('span');
    probe.style.color = 'light-dark(rgb(1, 1, 1), rgb(2, 2, 2))';
    document.body.append(probe);
    const colour = getComputedStyle(probe).color;
    probe.remove();
    return colour === 'rgb(2, 2, 2)' ? 'dark' : 'light';
  });

test.describe('the language menu', () => {
  test('choosing Galego goes to /gl and the held tickets are still there', async ({ page }) => {
    await feedIs(page, 'not-started');
    await holding(page, [{ number: '79432', wagerCents: 2000 }]);
    await page.goto('/es');
    await expect(page.locator('article', { hasText: '79432' })).toBeVisible();

    await page.getByRole('button', { name: /^Idioma/u }).click();
    await expect(page.getByRole('link', { name: 'Español' })).toHaveAttribute('aria-current', 'page');
    await page.keyboard.press('Escape');
    await goToGalego(page);
    await expect(page.locator('article', { hasText: '79432' })).toBeVisible();
  });

  test('with JavaScript disabled the language links still navigate', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/es');

    await goToGalego(page);
    await context.close();
  });
});

test.describe('the theme menu', () => {
  test('Dark, chosen once, is on <html> after a reload before any script of the app runs', async ({ page }) => {
    await page.goto('/es');
    await chooseTheme(page, 'Oscuro');
    await expect(page.locator('html')).toHaveAttribute('data-scheme', 'dark');
    expect(await page.evaluate(key => window.localStorage.getItem(key), THEME_KEY)).toBe('dark');

    // The app's scripts never load, so only the inline script in <head> can have set it.
    await page.route('**/_next/static/**/*.js', route => route.abort());
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-scheme', 'dark');
    expect(await paintedScheme(page)).toBe('dark');
    await page.unroute('**/_next/static/**/*.js');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-scheme', 'dark');
    await page.getByRole('button', { name: /^Tema/u }).click();
    await expect(page.getByRole('radio', { name: 'Oscuro' })).toBeChecked();
  });

  test('Light stays light when the device is dark', async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto('/es');
    expect(await paintedScheme(page)).toBe('dark');
    await chooseTheme(page, 'Claro');
    await expect(page.locator('html')).toHaveAttribute('data-scheme', 'light');
    expect(await paintedScheme(page)).toBe('light');
    await context.close();
  });

  test('Christmas sets its palette and keeps following the device scheme', async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto('/es');
    await chooseTheme(page, 'Navidad');

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'christmas');
    await expect(page.locator('html')).not.toHaveAttribute('data-scheme', /./u);
    expect(await paintedScheme(page)).toBe('dark');
    await page.emulateMedia({ colorScheme: 'light' });
    expect(await paintedScheme(page)).toBe('light');
    await context.close();
  });

  test('Automatic follows the device and clears what another choice set', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/es');
    await chooseTheme(page, 'Oscuro');
    await chooseTheme(page, 'Automático');

    await expect(page.locator('html')).not.toHaveAttribute('data-scheme', /./u);
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', /./u);
    expect(await page.evaluate(key => window.localStorage.getItem(key), THEME_KEY)).toBeNull();
    expect(await paintedScheme(page)).toBe('light');
    await page.emulateMedia({ colorScheme: 'dark' });
    expect(await paintedScheme(page)).toBe('dark');
  });
});
