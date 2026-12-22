import { expect, test } from '@playwright/test';

const LOCALES = ['es', 'en', 'ca', 'gl', 'eu'];

test.describe('languages', () => {
  test('a bare visit lands on the language the browser prefers', async ({ browser }) => {
    // The browser builds Accept-Language from its locale, as a person's browser does.
    const context = await browser.newContext({ locale: 'ca-ES' });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page).toHaveURL(/\/ca$/u);
    await context.close();
  });

  for (const locale of LOCALES) {
    test(`/${locale} is marked as its language and has one heading`, async ({ page }) => {
      await page.goto(`/${locale}`);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    });
  }

  test('a language the product does not speak is a not-found page', async ({ page }) => {
    const response = await page.goto('/fr');
    expect(response?.status()).toBe(404);
  });
});

test.describe('tickets on this device', () => {
  test('a ticket is added, kept across a reload and removed', async ({ page }) => {
    await page.goto('/es');
    await expect(page.getByText('Aún no has apuntado ningún número.')).toBeVisible();

    await page.getByLabel('Número', { exact: true }).fill('07214');
    await page.getByLabel('Importe jugado (€)').fill('5');
    await page.getByRole('button', { name: 'Añadir décimo' }).click();

    // The board's own list: the per-ticket chart is a list too.
    const board = page.getByRole('region', { name: 'Mis décimos' });
    const list = board.getByRole('list');
    await expect(list.getByRole('listitem')).toHaveCount(1);
    await expect(list).toContainText('5,00');

    await page.reload();
    await expect(board.getByRole('list').getByRole('listitem')).toHaveCount(1);

    await page.getByRole('button', { name: 'Quitar el número 07214' }).click();
    await expect(page.getByRole('status')).toContainText('Has quitado el número 07214.');
    await page.getByRole('button', { name: 'Deshacer' }).click();
    await expect(board.getByRole('list').getByRole('listitem')).toHaveCount(1);

    await page.getByRole('button', { name: 'Quitar el número 07214' }).click();
    await expect(page.getByText('Aún no has apuntado ningún número.')).toBeVisible();
  });

  test('a number that is not five digits is refused, and says why', async ({ page }) => {
    await page.goto('/en');
    await page.getByLabel('Number', { exact: true }).fill('42');
    await page.getByRole('button', { name: 'Add ticket' }).click();

    const field = page.getByLabel('Number', { exact: true });
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toBeFocused();
    await expect(page.getByText('Enter a five-digit number, from 00000 to 99999.')).toBeVisible();
    await expect(page.getByRole('list')).toHaveCount(0);
  });
});
