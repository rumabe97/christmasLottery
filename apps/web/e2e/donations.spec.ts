import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { feedIs, holding } from './support';
import type { Held, StubState } from './support';

// Donations and "add again" (the add form's third field and the board's second action). The
// recorded draw gives 79432 the first prize, so a wager of 4 € on it wins a fifth of 400.000 €.

const STORAGE_KEY = 'christmas-lottery:tickets:v1';

const band = (page: Page): Locator => page.getByRole('region', { name: 'Tu balance' });
const board = (page: Page): Locator => page.getByRole('region', { name: 'Mis décimos' });
const figure = (page: Page, label: string): Locator =>
  band(page)
    .locator('dt', { hasText: new RegExp(`^${label}$`, 'u') })
    .locator('xpath=following-sibling::dd[1]');
const cards = (page: Page, number: string): Locator => board(page).getByRole('listitem').filter({ hasText: number });

async function openWith(page: Page, state: StubState, held: readonly Held[]): Promise<void> {
  await feedIs(page, state);
  await holding(page, held);
  await page.goto('/es');
}

test.describe('a ticket with a donation', () => {
  test('counts in what was spent, never in the prize, and the balance is against what was spent', async ({ page }) => {
    await openWith(page, 'final', [{ number: '79432', wagerCents: 400, donationCents: 100 }]);

    await expect(figure(page, 'Jugado')).toHaveText('4,00 €');
    await expect(figure(page, 'Donativos')).toHaveText('1,00 €');
    await expect(figure(page, 'Gastado')).toHaveText('5,00 €');
    // The prize is the share of the 4 € wager: the donation does not scale it.
    await expect(figure(page, 'Premios antes de impuestos')).toHaveText('80.000,00 €');
    await expect(figure(page, 'Balance antes de impuestos')).toHaveText('+79.995,00 €');
    await expect(cards(page, '79432')).toContainText('1,00');

    // The charts say spent, and the ring's table holds the same figures as the band.
    const ring = page.locator('figure[data-chart="ring"]');
    const spentRow = ring
      .locator('table[data-chart-table]')
      .getByRole('row')
      .filter({ has: page.getByRole('rowheader', { name: 'Gastado', exact: true }) })
      .getByRole('cell')
      .first();
    await expect(spentRow).toHaveText('5,00 €');
  });

  test('without any donation the balance has no donations line and no spent total', async ({ page }) => {
    await openWith(page, 'final', [{ number: '79432', wagerCents: 400 }]);
    await expect(figure(page, 'Jugado')).toHaveText('4,00 €');
    await expect(band(page).locator('dt', { hasText: /^(Donativos|Gastado)$/u })).toHaveCount(0);
    await expect(figure(page, 'Balance antes de impuestos')).toHaveText('+79.996,00 €');
  });

  test('a ticket stored before donations existed still shows and is checked', async ({ page }) => {
    await feedIs(page, 'final');
    await page.addInitScript(
      ([key, value]) => {
        if (window.localStorage.getItem(key) === null) window.localStorage.setItem(key, value);
      },
      [STORAGE_KEY, JSON.stringify([{ id: 'old', number: '79432', wagerCents: 2000 }])] as const
    );
    await page.goto('/es');

    await expect(cards(page, '79432')).toContainText('400.000,00 €');
    await expect(figure(page, 'Premios antes de impuestos')).toHaveText('400.000,00 €');
    await expect(band(page).locator('dt', { hasText: /^Donativos$/u })).toHaveCount(0);
  });

  test('an invalid donation shows a field error and stores nothing', async ({ page }) => {
    await page.goto('/es');
    await page.getByLabel('Número', { exact: true }).fill('12345');
    const donation = page.getByLabel('Donativo (€)');
    await donation.fill('abc');
    await page.getByRole('button', { name: 'Añadir décimo' }).click();

    await expect(donation).toHaveAttribute('aria-invalid', 'true');
    await expect(donation).toBeFocused();
    await expect(page.getByText('Escribe un importe como 1 o 0,50, o déjalo vacío.')).toBeVisible();
    await expect(page.getByText('Aún no has apuntado ningún número.')).toBeVisible();
    expect(await page.evaluate(key => window.localStorage.getItem(key), STORAGE_KEY)).toBeNull();
  });

  test('an empty donation is none, and a typed one is kept across a reload', async ({ page }) => {
    await page.goto('/es');
    await page.getByLabel('Número', { exact: true }).fill('12345');
    await page.getByRole('button', { name: 'Añadir décimo' }).click();
    await expect(cards(page, '12345')).toHaveCount(1);
    await expect(cards(page, '12345')).not.toContainText('Donativo');

    await page.getByLabel('Número', { exact: true }).fill('54321');
    await page.getByLabel('Donativo (€)').fill('0,50');
    await page.getByRole('button', { name: 'Añadir décimo' }).click();
    await page.reload();
    await expect(cards(page, '54321')).toContainText('0,50');
  });
});

test.describe('add again', () => {
  test('puts the number in the form, focuses the wager and a second add makes a second card', async ({ page }) => {
    await page.goto('/es');
    await page.getByLabel('Número', { exact: true }).fill('07214');
    await page.getByLabel('Importe jugado (€)').fill('5');
    await page.getByRole('button', { name: 'Añadir décimo' }).click();
    await expect(cards(page, '07214')).toHaveCount(1);
    await expect(page.getByLabel('Número', { exact: true })).toHaveValue('');

    await page.getByRole('button', { name: 'Añadir otra vez el número 07214' }).click();
    await expect(page.getByLabel('Número', { exact: true })).toHaveValue('07214');
    await expect(page.getByLabel('Importe jugado (€)')).toBeFocused();

    await page.getByRole('button', { name: 'Añadir décimo' }).click();
    await expect(cards(page, '07214')).toHaveCount(2);
  });

  test('is beside remove on every card, and removing one leaves the other', async ({ page }) => {
    await openWith(page, 'not-started', [
      { number: '07214', wagerCents: 500 },
      { number: '07214', wagerCents: 500 }
    ]);
    await expect(page.getByRole('button', { name: 'Añadir otra vez el número 07214' })).toHaveCount(2);
    await page.getByRole('button', { name: 'Quitar el número 07214' }).first().click();
    await expect(cards(page, '07214')).toHaveCount(1);
  });
});
