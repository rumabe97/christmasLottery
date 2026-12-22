import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { DURING_THE_DRAW, ZONES_KEY, bodyOf, feedIs, holding, summaryOf, zone } from './support';
import type { StubState } from './support';

// The top prizes table and the page's folding zones. The recorded final draw pays 79432 the first
// prize; its thirteen numbers are listed below in the programme's order.

const FINAL_NUMBERS = [
  ['first', '79432'],
  ['second', '70048'],
  ['third', '90693'],
  ['fourth1', '78477'],
  ['fourth2', '25508'],
  ['fifth1', '23112'],
  ['fifth2', '60649'],
  ['fifth3', '77715'],
  ['fifth4', '25412'],
  ['fifth5', '61366'],
  ['fifth6', '94273'],
  ['fifth7', '41716'],
  ['fifth8', '18669']
] as const;

const PER_DECIMO = { first: '400.000,00 €', second: '125.000,00 €', third: '50.000,00 €', fourth: '20.000,00 €', fifth: '6.000,00 €' };
const amountOf = (id: string): string => PER_DECIMO[id.replace(/\d$/u, '') as keyof typeof PER_DECIMO];

const prizes = (page: Page): Locator => page.locator('section[data-top-prizes]');
const row = (page: Page, id: string): Locator => prizes(page).locator(`tr[data-slot="${id}"]`);
const numberCell = (page: Page, id: string): Locator => row(page, id).getByRole('cell').nth(1);

async function open(page: Page, state: StubState, held: Parameters<typeof holding>[1] = []): Promise<void> {
  await feedIs(page, state);
  await holding(page, held);
  await page.goto('/es');
  // A zone folds through the page's script: a click before it has hydrated would not be kept.
  await expect(page.getByRole('button', { name: /^Tema/u })).toHaveAttribute('aria-expanded', /^(true|false)$/u);
}

test.describe('the top prizes table', () => {
  test('before the draw lists the thirteen prizes with what each pays, all pending', async ({ page }) => {
    await open(page, 'not-started');
    const table = prizes(page).getByRole('table', { name: 'Lo que paga cada gran premio al décimo y su número en cuanto sale.' });
    await expect(table.getByRole('columnheader')).toHaveText(['Premio', 'Al décimo', 'Número']);
    await expect(table.locator('tbody tr')).toHaveCount(13);
    for (const [id] of FINAL_NUMBERS) {
      await expect(row(page, id).getByRole('cell').first()).toHaveText(amountOf(id));
      await expect(numberCell(page, id)).toHaveText('Pendiente');
    }
    await expect(row(page, 'first').getByRole('rowheader')).toHaveText('Primer premio');
    await expect(row(page, 'fifth8').getByRole('rowheader')).toHaveText('Quinto premio 8');
    await expect(prizes(page).locator('p', { hasText: /^Pedrea, 100,00\s€ al décimo: han salido 0 de 1\.794 números\.$/u })).toHaveCount(1);
  });

  test('in progress shows the numbers out so far and the rest pending', async ({ page }) => {
    await open(page, 'partial');
    for (const [id, number] of FINAL_NUMBERS.slice(0, 11)) await expect(numberCell(page, id)).toHaveText(number);
    for (const [id] of FINAL_NUMBERS.slice(11)) await expect(numberCell(page, id)).toHaveText('Pendiente');
  });

  test('final shows every number and counts the pedrea', async ({ page }) => {
    await open(page, 'final');
    for (const [id, number] of FINAL_NUMBERS) await expect(numberCell(page, id)).toHaveText(number);
    await expect(
      prizes(page).locator('p', { hasText: /^Pedrea, 100,00\s€ al décimo: han salido [\d.]+ de 1\.794 números\.$/u })
    ).toHaveCount(1);
    await expect(prizes(page).locator('tr[data-mine]')).toHaveCount(0);
  });

  test('marks only the held number that won, "Es tuyo"', async ({ page }) => {
    await open(page, 'final', [
      { number: '79432', wagerCents: 400 },
      { number: '00001', wagerCents: 400 }
    ]);
    const mine = prizes(page).locator('tr[data-mine]');
    await expect(mine).toHaveCount(1);
    await expect(mine).toHaveAttribute('data-slot', 'first');
    await expect(mine).toContainText('Es tuyo');
    await expect(row(page, 'second')).not.toContainText('Es tuyo');
  });

  test('shows what was typed by hand, marked, while the feed is down', async ({ page }) => {
    await page.clock.install({ time: DURING_THE_DRAW });
    await open(page, 'down');
    await expect(prizes(page).getByText('Apuntado a mano')).toHaveCount(0);
    // No answer has been read yet: the table says so instead of calling every prize pending.
    await expect(prizes(page).getByText('Los grandes premios aparecerán aquí en cuanto podamos leer el sorteo.')).toBeVisible();
    for (const [id] of FINAL_NUMBERS) await expect(numberCell(page, id)).toHaveText('—Aún sin datos');
    await expect(prizes(page).getByText('Pendiente')).toHaveCount(0);
    await expect(prizes(page).getByText(/^Pedrea,/u)).toHaveCount(0);
    await summaryOf(page, 'manual').click();
    await page.getByLabel('Primer premio', { exact: true }).fill('12345');
    await page.getByRole('button', { name: 'Guardar' }).click();

    await expect(numberCell(page, 'first')).toHaveText('12345');
    await expect(numberCell(page, 'second')).toHaveText('Pendiente');
    await expect(prizes(page).getByText('Apuntado a mano')).toBeVisible();
  });
});

const ZONES = ['prizes', 'board', 'charts', 'form', 'manual'] as const;
const OPEN_ON_FIRST_VISIT = ['prizes', 'board', 'charts', 'form'];
const HEADINGS = { prizes: 'Grandes premios', board: 'Mis décimos', charts: 'Tus gráficos', form: 'Añadir un número' } as const;

const stored = (page: Page): Promise<string | null> => page.evaluate(key => window.localStorage.getItem(key), ZONES_KEY);

test.describe('the folding zones', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, 'final', [{ number: '79432', wagerCents: 400 }]);
  });

  test('on a first visit every zone is open but entering prizes by hand', async ({ page }) => {
    for (const id of ZONES) {
      if (OPEN_ON_FIRST_VISIT.includes(id)) await expect(zone(page, id)).toHaveAttribute('open', '');
      else await expect(zone(page, id)).not.toHaveAttribute('open');
    }
    for (const [id, name] of Object.entries(HEADINGS)) await expect(summaryOf(page, id).getByRole('heading', { name })).toBeVisible();
    await expect(page.getByRole('form', { name: 'Añadir un número' })).toBeVisible();
    await expect(summaryOf(page, 'board')).toContainText('1 número');
  });

  for (const id of ZONES) {
    test(`${id}: a click folds it and unfolds it`, async ({ page }) => {
      const wasOpen = OPEN_ON_FIRST_VISIT.includes(id);
      await summaryOf(page, id).click();
      if (wasOpen) await expect(bodyOf(page, id)).toBeHidden();
      else await expect(bodyOf(page, id)).toBeVisible();
      await summaryOf(page, id).click();
      if (wasOpen) await expect(bodyOf(page, id)).toBeVisible();
      else await expect(bodyOf(page, id)).toBeHidden();
    });

    test(`${id}: Enter and Space on the summary fold and unfold it`, async ({ page }) => {
      const wasOpen = OPEN_ON_FIRST_VISIT.includes(id);
      const summary = summaryOf(page, id);
      await summary.focus();
      await page.keyboard.press('Enter');
      await expect(zone(page, id)).toHaveJSProperty('open', !wasOpen);
      await expect(summary).toBeFocused();
      await page.keyboard.press('Space');
      await expect(zone(page, id)).toHaveJSProperty('open', wasOpen);
    });
  }

  test('folded zones survive a reload: closed, kept on the device, and hidden before any script runs', async ({ page }) => {
    for (const id of ['board', 'charts', 'form']) await summaryOf(page, id).click();
    await expect.poll(() => stored(page)).toContain('"board":false');
    expect(JSON.parse((await stored(page)) ?? '{}')).toMatchObject({ board: false, charts: false, form: false });

    // Once hydrated each zone drops its own mark: what stays is the details' own state.
    await page.reload();
    for (const id of ['board', 'charts', 'form']) {
      await expect(zone(page, id)).not.toHaveAttribute('open');
      await expect(bodyOf(page, id)).toBeHidden();
    }
    await expect(zone(page, 'prizes')).toHaveAttribute('open', '');

    // With the app's scripts blocked the server's HTML has every zone open: only the head's own
    // script and the stylesheet keep the folded ones from being drawn.
    await page.route('**/_next/static/**/*.js', route => route.abort());
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-folded', /board/u);
    for (const id of ['board', 'charts', 'form']) await expect(bodyOf(page, id)).toBeHidden();
    await expect(bodyOf(page, 'prizes')).toBeVisible();
  });

  test('"Añadir otra vez" with the form folded opens it and focuses the wager', async ({ page }) => {
    await summaryOf(page, 'form').click();
    await expect(bodyOf(page, 'form')).toBeHidden();
    await page.getByRole('button', { name: 'Añadir otra vez el número 79432' }).click();

    await expect(zone(page, 'form')).toHaveAttribute('open', '');
    await expect(page.getByLabel('Número', { exact: true })).toHaveValue('79432');
    await expect(page.getByLabel('Importe jugado (€)')).toBeFocused();
  });
});
