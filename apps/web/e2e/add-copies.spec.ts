import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { feedIs } from './support';

// The add form's "Veces" field (how many equal slips are held). The recorded draw gives 79432
// the first prize, so a wager of 4 € on it wins a fifth of 400.000 €.

const STORAGE_KEY = 'christmas-lottery:tickets:v1';

const band = (page: Page): Locator => page.getByRole('region', { name: 'Tu balance' });
const board = (page: Page): Locator => page.getByRole('region', { name: 'Mis décimos' });
const figure = (page: Page, label: string): Locator =>
  band(page)
    .locator('dt', { hasText: new RegExp(`^${label}$`, 'u') })
    .locator('xpath=following-sibling::dd[1]');
const cards = (page: Page, number: string): Locator => board(page).getByRole('listitem').filter({ hasText: number });
const cardOf = (page: Page, number: string): Locator => cards(page, number).first();
const inCard = (card: Locator, label: string): Locator =>
  card.locator('dt', { hasText: new RegExp(`^${label}$`, 'u') }).locator('xpath=following-sibling::dd[1]');
const ticketsStored = (page: Page): Promise<string | null> => page.evaluate(key => window.localStorage.getItem(key), STORAGE_KEY);

const addForm = (page: Page): Locator => page.locator('form').filter({ has: page.getByRole('button', { name: 'Añadir décimo' }) });

test.describe('the add form asks how many slips', () => {
  test('starts at 1 with its hint, and 79432 with copies 3 and a donation triples prize and spend, then survives a reload', async ({
    page
  }) => {
    await feedIs(page, 'final');
    await page.goto('/es');
    const form = addForm(page);
    const copies = form.getByLabel('Veces');
    await expect(copies).toHaveValue('1');
    await expect(form.getByText('Cuántas participaciones iguales tienes de este número.')).toBeVisible();

    await form.getByLabel('Número', { exact: true }).fill('79432');
    await form.getByLabel('Importe jugado (€)').fill('4');
    await form.getByLabel('Donativo (€)').fill('1');
    await copies.fill('3');
    await form.getByRole('button', { name: 'Añadir décimo' }).click();

    const card = cardOf(page, '79432');
    const check = async (): Promise<void> => {
      await expect(inCard(card, 'Te corresponde')).toHaveText('240.000,00 €');
      await expect(inCard(card, 'Veces')).toHaveText('×3');
      await expect(inCard(card, 'Total gastado')).toHaveText('15,00 €');
      await expect(figure(page, 'Jugado')).toHaveText('12,00 €');
      await expect(figure(page, 'Donativos')).toHaveText('3,00 €');
      await expect(figure(page, 'Gastado')).toHaveText('15,00 €');
    };
    await check();
    await expect(copies).toHaveValue('1');
    expect(JSON.parse((await ticketsStored(page)) ?? '[]')).toMatchObject([
      { number: '79432', wagerCents: 400, donationCents: 100, copies: 3 }
    ]);
    await page.reload();
    await check();
  });

  for (const bad of ['', '0', '101', '1,5', 'x']) {
    test(`copies "${bad}" is refused with a field error, focus on it, and stores nothing`, async ({ page }) => {
      await page.goto('/es');
      const form = addForm(page);
      const copies = form.getByLabel('Veces');
      await form.getByLabel('Número', { exact: true }).fill('12345');
      await copies.fill(bad);
      await form.getByRole('button', { name: 'Añadir décimo' }).click();

      await expect(copies).toHaveAttribute('aria-invalid', 'true');
      await expect(copies).toBeFocused();
      const message = form.getByText('Escribe un número entero de 1 a 100.');
      await expect(message).toBeVisible();
      const describedBy = await copies.getAttribute('aria-describedby');
      expect(describedBy?.split(' ')).toContain(await message.getAttribute('id'));
      await expect(page.getByText('Aún no has apuntado ningún número.')).toBeVisible();
      expect(await ticketsStored(page)).toBeNull();
    });
  }

  test('adding again puts the number back with Veces at 1 and the wager focused', async ({ page }) => {
    await page.goto('/es');
    const form = addForm(page);
    await form.getByLabel('Número', { exact: true }).fill('07214');
    await form.getByLabel('Importe jugado (€)').fill('5');
    await form.getByLabel('Veces').fill('4');
    await form.getByRole('button', { name: 'Añadir décimo' }).click();
    await expect(cards(page, '07214')).toHaveCount(1);
    await expect(form.getByLabel('Veces')).toHaveValue('1');

    await form.getByLabel('Veces').fill('7');
    await page.getByRole('button', { name: 'Añadir otra vez el número 07214' }).click();
    await expect(form.getByLabel('Número', { exact: true })).toHaveValue('07214');
    await expect(form.getByLabel('Veces')).toHaveValue('1');
    await expect(form.getByLabel('Importe jugado (€)')).toBeFocused();
  });
});
