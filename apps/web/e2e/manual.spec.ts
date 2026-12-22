import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { DURING_THE_DRAW, feedIs, holding, summaryOf, untilShown, zone as sharedZone } from './support';

// Entering the drawn prizes by hand (project 001, US3), with the feed down and when it comes back.

const zone = (page: Page): Locator => sharedZone(page, 'manual');
const door = (page: Page): Locator => summaryOf(page, 'manual');
const REPLACED = 'Los resultados han sustituido lo que apuntaste en: Primer premio.';

test.describe('prizes entered by hand', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: DURING_THE_DRAW });
  });

  test('an entry saved before the draw does not count', async ({ page }) => {
    await page.clock.setSystemTime(new Date(DURING_THE_DRAW.getTime() - 3 * 60 * 60 * 1000));
    await feedIs(page, 'down');
    await holding(page, [{ number: '79432', wagerCents: 2000 }]);
    await page.goto('/es');
    await door(page).click();
    await page.getByLabel('Primer premio', { exact: true }).fill('79432');
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.locator('article', { hasText: '79432' })).not.toContainText('Primer premio');
  });

  test('with the feed down the page says so and the way in is reachable', async ({ page }) => {
    await feedIs(page, 'down');
    await page.goto('/es');

    await expect(page.getByText('Ahora mismo no podemos leer los resultados. Lo seguimos intentando.')).toBeVisible();
    await expect(door(page)).toHaveText('Apuntar premios a mano');
    await expect(zone(page)).not.toHaveAttribute('open');
    await door(page).click();
    await expect(zone(page)).toHaveAttribute('open', '');
    await expect(page.getByRole('group', { name: 'Premios apuntados a mano' })).toBeVisible();
    for (const name of [
      'Primer premio',
      'Segundo premio',
      'Tercer premio',
      'Cuarto premio 1',
      'Cuarto premio 2',
      'Quinto premio 1',
      'Quinto premio 8'
    ]) {
      await expect(page.getByLabel(name, { exact: true })).toBeVisible();
    }
  });

  test('a first prize typed by hand pays a held ticket, marked as entered by hand', async ({ page }) => {
    await feedIs(page, 'down');
    await holding(page, [{ number: '79432', wagerCents: 2000 }]);
    await page.goto('/es');
    const ticket = page.locator('article', { hasText: '79432' });
    await expect(ticket).not.toContainText('Primer premio');

    await door(page).click();
    await page.getByLabel('Primer premio', { exact: true }).fill('79432');
    await page.getByRole('button', { name: 'Guardar' }).click();

    await expect(zone(page)).not.toHaveAttribute('open');
    await expect(door(page)).toBeFocused();
    await expect(ticket).toContainText('Primer premio');
    await expect(ticket).toContainText('400.000,00 €');
    await expect(ticket).toContainText('Apuntado a mano');
    await expect(page.locator('[data-status]').getByText('Apuntado a mano')).toBeVisible();
    await expect(page.locator('[data-announcer]')).toContainText('Premios guardados');
    await page.clock.runFor(6000);
    await expect(page.locator('[data-announcer]')).toContainText('79432');

    await page.reload();
    await expect(page.locator('article', { hasText: '79432' })).toContainText('Apuntado a mano');
  });

  test('when the feed comes back with another first prize, the feed wins and the page says so', async ({ page }) => {
    await feedIs(page, 'down');
    await holding(page, [
      { number: '79432', wagerCents: 2000 },
      { number: '11111', wagerCents: 2000 }
    ]);
    await page.goto('/es');
    await door(page).click();
    await page.getByLabel('Primer premio', { exact: true }).fill('11111');
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.locator('article', { hasText: '11111' })).toContainText('Apuntado a mano');

    await feedIs(page, 'partial');
    await untilShown(page, () => expect(page.getByText(REPLACED)).toBeVisible({ timeout: 500 }));

    const fromFeed = page.locator('article', { hasText: '79432' });
    await expect(fromFeed).toContainText('400.000,00 €');
    await expect(fromFeed).not.toContainText('Apuntado a mano');
    await expect(page.locator('article', { hasText: '11111' })).not.toContainText('Primer premio');
    await expect(page.locator('[data-status]').getByText('Apuntado a mano')).toHaveCount(0);
  });

  test('after a reload the form starts from what was saved, so a new save keeps it', async ({ page }) => {
    await feedIs(page, 'down');
    await holding(page, [{ number: '79432', wagerCents: 2000 }]);
    await page.goto('/es');
    await door(page).click();
    await page.getByLabel('Primer premio', { exact: true }).fill('79432');
    await page.getByRole('button', { name: 'Guardar' }).click();

    await page.reload();
    await door(page).click();
    await expect(page.getByLabel('Primer premio', { exact: true })).toHaveValue('79432');
    await page.getByLabel('Segundo premio', { exact: true }).fill('12345');
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.locator('article', { hasText: '79432' })).toContainText('Primer premio');
  });

  test('a number typed in two prizes is refused and the field is focused', async ({ page }) => {
    await feedIs(page, 'down');
    await page.goto('/es');
    await door(page).click();
    await page.getByLabel('Primer premio', { exact: true }).fill('12345');
    await page.getByLabel('Segundo premio', { exact: true }).fill('12345');
    await page.getByRole('button', { name: 'Guardar' }).click();

    await expect(page.getByText('Este número ya está en otro premio. Cada número sale una sola vez.')).toBeVisible();
    await expect(page.getByLabel('Segundo premio', { exact: true })).toBeFocused();
    await expect(page.getByLabel('Segundo premio', { exact: true })).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByRole('group', { name: 'Premios apuntados a mano' })).toBeVisible();
  });

  test('a prize that is not five digits is refused with the format message', async ({ page }) => {
    await feedIs(page, 'down');
    await page.goto('/es');
    await door(page).click();
    await page.getByLabel('Tercer premio', { exact: true }).fill('123');
    await page.getByRole('button', { name: 'Guardar' }).click();

    await expect(page.getByText('Escribe un número de cinco cifras, de 00000 a 99999, o déjalo vacío.')).toBeVisible();
    await expect(page.getByLabel('Tercer premio', { exact: true })).toBeFocused();
  });

  test('clearing what was entered removes the mark and keeps the panel open', async ({ page }) => {
    await feedIs(page, 'down');
    await holding(page, [{ number: '79432', wagerCents: 2000 }]);
    await page.goto('/es');
    await door(page).click();
    await page.getByLabel('Primer premio', { exact: true }).fill('79432');
    await page.getByRole('button', { name: 'Guardar' }).click();
    const ticket = page.locator('article', { hasText: '79432' });
    await expect(ticket).toContainText('Apuntado a mano');

    await door(page).click();
    await page.getByRole('button', { name: 'Borrar lo apuntado' }).click();

    await expect(zone(page)).toHaveAttribute('open', '');
    await expect(door(page)).toBeFocused();
    await page.clock.runFor(6000);
    await expect(page.locator('[data-announcer]')).not.toContainText('79432');
    await expect(page.getByLabel('Primer premio', { exact: true })).toHaveValue('');
    await expect(page.getByText('Apuntado a mano')).toHaveCount(0);
    await expect(ticket).not.toContainText('Primer premio');
    await page.reload();
    await expect(page.getByText('Apuntado a mano')).toHaveCount(0);
  });
});
