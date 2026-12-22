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

const cardOf = (page: Page, number: string): Locator => board(page).getByRole('listitem').filter({ hasText: number }).first();
const editOf = (card: Locator): Locator => card.getByRole('group', { name: /^Editar el número/u });
const ticketsStored = (page: Page): Promise<string | null> => page.evaluate(key => window.localStorage.getItem(key), STORAGE_KEY);

/** The amount beside a label inside a card's facts or prizes. */
const inCard = (card: Locator, label: string): Locator =>
  card.locator('dt', { hasText: new RegExp(`^${label}$`, 'u') }).locator('xpath=following-sibling::dd[1]');

test.describe('editing a ticket in place', () => {
  test('copies 3 with a donation: the prize triples, the card says so, the balance triples, and it survives a reload', async ({ page }) => {
    await openWith(page, 'final', [{ number: '79432', wagerCents: 2000 }]);
    const card = cardOf(page, '79432');
    await expect(inCard(card, 'Te corresponde')).toHaveText('400.000,00 €');

    await card.getByRole('button', { name: 'Editar el número 79432' }).click();
    const edit = editOf(card);
    await expect(edit.getByLabel('Importe jugado (€)')).toBeFocused();
    await edit.getByLabel('Donativo (€)').fill('1');
    await edit.getByLabel('Veces').fill('3');
    await card.getByRole('button', { name: 'Guardar cambios' }).click();

    await expect(edit).toHaveCount(0);
    await expect(card.getByRole('button', { name: 'Editar el número 79432' })).toBeFocused();
    const check = async (): Promise<void> => {
      await expect(inCard(card, 'Te corresponde')).toHaveText('1.200.000,00 €');
      await expect(inCard(card, 'Veces')).toHaveText('×3');
      await expect(inCard(card, 'Total gastado')).toHaveText('63,00 €');
      await expect(figure(page, 'Jugado')).toHaveText('60,00 €');
      await expect(figure(page, 'Donativos')).toHaveText('3,00 €');
      await expect(figure(page, 'Gastado')).toHaveText('63,00 €');
    };
    await check();
    await page.reload();
    await check();
  });

  test('Escape cancels with no change and the focus goes back to Editar', async ({ page }) => {
    await openWith(page, 'final', [{ number: '79432', wagerCents: 2000 }]);
    const card = cardOf(page, '79432');
    const before = await ticketsStored(page);
    await card.getByRole('button', { name: 'Editar el número 79432' }).click();
    const edit = editOf(card);
    await edit.getByLabel('Veces').fill('9');
    await edit.getByLabel('Importe jugado (€)').fill('7');
    await page.keyboard.press('Escape');

    await expect(edit).toHaveCount(0);
    await expect(card.getByRole('button', { name: 'Editar el número 79432' })).toBeFocused();
    await expect(inCard(card, 'Te corresponde')).toHaveText('400.000,00 €');
    expect(await ticketsStored(page)).toBe(before);
  });

  test('Cancelar closes it unchanged', async ({ page }) => {
    await openWith(page, 'final', [{ number: '79432', wagerCents: 2000 }]);
    const card = cardOf(page, '79432');
    await card.getByRole('button', { name: 'Editar el número 79432' }).click();
    await editOf(card).getByLabel('Veces').fill('9');
    await card.getByRole('button', { name: 'Cancelar' }).click();
    await expect(editOf(card)).toHaveCount(0);
    await expect(card.getByRole('button', { name: 'Editar el número 79432' })).toBeFocused();
    await expect(figure(page, 'Jugado')).toHaveText('20,00 €');
  });

  for (const bad of ['0', 'abc', '101']) {
    test(`copies "${bad}" is refused with a field error and stores nothing`, async ({ page }) => {
      await openWith(page, 'final', [{ number: '79432', wagerCents: 2000 }]);
      const card = cardOf(page, '79432');
      const before = await ticketsStored(page);
      await card.getByRole('button', { name: 'Editar el número 79432' }).click();
      const edit = editOf(card);
      const copies = edit.getByLabel('Veces');
      await copies.fill(bad);
      await card.getByRole('button', { name: 'Guardar cambios' }).click();

      await expect(copies).toHaveAttribute('aria-invalid', 'true');
      await expect(copies).toBeFocused();
      await expect(edit.getByText('Escribe un número entero de 1 a 100.')).toBeVisible();
      expect(await ticketsStored(page)).toBe(before);
      await card.getByRole('button', { name: 'Cancelar' }).click();
      await expect(figure(page, 'Jugado')).toHaveText('20,00 €');
    });
  }

  test('a prize above the exemption with copies 2 nets twice the one-slip net', async ({ page }) => {
    await openWith(page, 'final', [{ number: '79432', wagerCents: 2000 }]);
    const card = cardOf(page, '79432');
    await expect(inCard(card, 'Neto, tras la retención')).toHaveText('328.000,00 €');

    await card.getByRole('button', { name: 'Editar el número 79432' }).click();
    await editOf(card).getByLabel('Veces').fill('2');
    await card.getByRole('button', { name: 'Guardar cambios' }).click();
    await expect(inCard(card, 'Te corresponde')).toHaveText('800.000,00 €');
    await expect(inCard(card, 'Neto, tras la retención')).toHaveText('656.000,00 €');
    await expect(figure(page, 'Premios tras impuestos')).toHaveText('656.000,00 €');
  });

  test('a ticket stored before copies existed counts as one', async ({ page }) => {
    await openWith(page, 'final', [{ number: '79432', wagerCents: 2000, donationCents: 0 }]);
    await expect(inCard(cardOf(page, '79432'), 'Veces')).toHaveCount(0);
    await expect(figure(page, 'Premios antes de impuestos')).toHaveText('400.000,00 €');
  });
});

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

async function rectOf(target: Locator): Promise<Rect> {
  const box = await target.boundingBox();
  if (box === null) throw new Error('not laid out');
  return box;
}

test.describe('the three card actions', () => {
  for (const width of [320, 390, 1280]) {
    test(`sit in one row, none wrapping, each at least 44 by 44 (${String(width)} px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await openWith(page, 'not-started', [{ number: '07214', wagerCents: 500 }]);
      const card = cardOf(page, '07214');
      const names = ['Editar el número 07214', 'Añadir otra vez el número 07214', 'Quitar el número 07214'];
      const measure = async (): Promise<Rect[]> => {
        const found: Rect[] = [];
        for (const name of names) found.push(await rectOf(card.getByRole('button', { name })));
        return found;
      };
      for (const name of names) await expect(card.getByRole('button', { name })).toBeVisible();
      // The card makes its entrance by moving, so the row is measured once it has settled.
      await expect
        .poll(async () => {
          const tops = (await measure()).map(box => box.y);
          return Math.max(...tops) - Math.min(...tops);
        })
        .toBeLessThanOrEqual(1);
      await expect
        .poll(async () => {
          const first = (await measure())[0]?.y ?? 0;
          await page.waitForTimeout(150);
          return Math.abs(((await measure())[0]?.y ?? 0) - first);
        })
        .toBeLessThan(0.1);
      const boxes = await measure();
      const cardBox = await rectOf(card);
      for (const box of boxes) {
        expect(box.width).toBeGreaterThanOrEqual(43.5);
        expect(box.height).toBeGreaterThanOrEqual(43.5);
        expect(box.x + box.width).toBeLessThanOrEqual(cardBox.x + cardBox.width + 0.5);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });
  }
});
