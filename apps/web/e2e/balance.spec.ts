import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { feedIs, holding } from './support';
import type { Held, StubState } from './support';

// The overall balance (project 002, US1): what was played against what was won, before and
// after tax. Amounts come from the recorded draw, where 79432 holds the first prize, so no date
// and no year is asserted.

const balanceOf = (page: Page): Locator => page.getByRole('region', { name: 'Tu balance' });

/** The figure a label names inside the balance band: its definition list holds the term and then its amount. */
const figure = (band: Locator, label: string): Locator =>
  band.locator('dt', { hasText: new RegExp(`^${label}$`, 'u') }).locator('xpath=following-sibling::dd[1]');

/** One balance row (the label, its signed amount and the word that says gain or loss). */
const result = (band: Locator, label: string): Locator =>
  band.locator('div[data-tone]', { has: band.page().locator('dt', { hasText: new RegExp(`^${label}$`, 'u') }) });

/** The page as a device holding these tickets sees it while the feed is in this state. */
async function openWith(page: Page, state: StubState, held: readonly Held[]): Promise<Locator> {
  await feedIs(page, state);
  await holding(page, held);
  await page.goto('/es');
  return balanceOf(page);
}

test.describe('the overall balance', () => {
  for (const state of ['partial', 'final'] as const) {
    test(`a first prize at 20 € (${state} feed): prizes and balances, before and after tax`, async ({ page }) => {
      await feedIs(page, state);
      await holding(page, [{ number: '79432', wagerCents: 2000 }]);
      await page.goto('/es');

      const band = balanceOf(page);
      await expect(figure(band, 'Jugado')).toHaveText('20,00 €');
      await expect(figure(band, 'Premios antes de impuestos')).toHaveText('400.000,00 €');
      await expect(figure(band, 'Premios tras impuestos')).toHaveText('328.000,00 €');
      await expect(figure(band, 'Balance antes de impuestos')).toHaveText('+399.980,00 €');
      await expect(figure(band, 'Balance tras impuestos')).toHaveText('+327.980,00 €');
      await expect(result(band, 'Balance tras impuestos')).toHaveAttribute('data-tone', 'gain');
      await expect(result(band, 'Balance tras impuestos')).toContainText('Ganas');
      await expect(band).toContainText('1 número premiado');
    });
  }

  test('a refund only gives an even balance, and all of what was played comes back', async ({ page }) => {
    // 00002 ends in the first prize's last digit: the refund, the price of the décimo.
    const band = await openWith(page, 'final', [{ number: '00002', wagerCents: 2000 }]);
    await expect(figure(band, 'Premios antes de impuestos')).toHaveText('20,00 €');
    await expect(figure(band, 'Balance antes de impuestos')).toHaveText('0,00 €');
    await expect(result(band, 'Balance antes de impuestos')).toHaveAttribute('data-tone', 'even');
    await expect(result(band, 'Balance antes de impuestos')).toContainText('Ni ganas ni pierdes');
    await expect(figure(band, 'Recuperado')).toHaveText(/^100\s%\sde lo gastado$/u);
  });

  test('a losing set at the final feed shows a loss of what was played', async ({ page }) => {
    const band = await openWith(page, 'final', [{ number: '00001', wagerCents: 2000 }]);
    await expect(figure(band, 'Jugado')).toHaveText('20,00 €');
    await expect(figure(band, 'Premios antes de impuestos')).toHaveText('0,00 €');
    await expect(figure(band, 'Balance antes de impuestos')).toHaveText('-20,00 €');
    await expect(figure(band, 'Balance tras impuestos')).toHaveText('-20,00 €');
    await expect(result(band, 'Balance tras impuestos')).toHaveAttribute('data-tone', 'loss');
    await expect(result(band, 'Balance tras impuestos')).toContainText('Pierdes');
    await expect(band).toContainText('0 números premiados');
    await expect(band.getByText('Ganas', { exact: true })).toHaveCount(0);
  });

  test('before the draw: what was played, "not known yet" and no loss', async ({ page }) => {
    const band = await openWith(page, 'not-started', [{ number: '79432', wagerCents: 2000 }]);
    await expect(figure(band, 'Jugado')).toHaveText('20,00 €');
    await expect(band.getByText('Aún no se conoce', { exact: true })).toBeVisible();
    await expect(band.getByText(/Los premios aún no se conocen/u)).toBeVisible();
    await expect(band.locator('[data-tone]')).toHaveCount(0);
    await expect(band.getByText('Pierdes', { exact: true })).toHaveCount(0);
    await expect(band.getByText(/Balance (antes|tras) de impuestos/u)).toHaveCount(0);
  });

  test('during the draw it is tagged provisional and may grow; once final it is not', async ({ page }) => {
    const band = await openWith(page, 'partial', [{ number: '79432', wagerCents: 2000 }]);
    await expect(band.getByText('Provisional', { exact: true })).toBeVisible();
    await expect(band.getByText(/Puede subir mientras siga el sorteo\./u)).toBeVisible();

    await feedIs(page, 'final');
    await page.reload();
    await expect(figure(balanceOf(page), 'Balance tras impuestos')).toHaveText('+327.980,00 €');
    await expect(balanceOf(page).getByText('Provisional', { exact: true })).toHaveCount(0);
    await expect(balanceOf(page).getByText(/Puede subir/u)).toHaveCount(0);
  });
});
