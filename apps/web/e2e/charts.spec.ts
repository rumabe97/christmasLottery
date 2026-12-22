import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { JUST_BEFORE_THE_DRAW, POLL_MS, feedIs, holding, untilShown } from './support';
import type { Held, StubState } from './support';

// The four charts (project 002, US3). The recorded draw gives 79432 the first prize, 00002 the
// refund and 00001 nothing, so no date and no year is asserted but the draw's own, read from the
// clock the way the app reads it.

const HISTORY_KEY = 'christmas-lottery:history:v1';
const DRAW_YEAR = Number(new Intl.DateTimeFormat('en', { timeZone: 'Europe/Madrid', year: 'numeric' }).format(new Date()));
// Listed worst to best on purpose: the bars must come out best to worst whatever the order held.
const THREE: readonly Held[] = [
  { number: '00001', wagerCents: 2000 },
  { number: '00002', wagerCents: 2000 },
  { number: '79432', wagerCents: 2000 }
];

interface StoredHistory {
  year: number;
  points: { at: string; grossCents: number; netCents: number }[];
}

const section = (page: Page): Locator => page.locator('section[data-charts]');
const chart = (page: Page, name: 'ring' | 'tickets' | 'types' | 'history'): Locator => page.locator(`figure[data-chart="${name}"]`);
const tableOf = (figure: Locator): Locator => figure.locator('table[data-chart-table]');

/** The amount in the second cell of the table row whose header says this. */
const amountOf = (figure: Locator, header: string): Locator =>
  tableOf(figure)
    .getByRole('row')
    .filter({ has: figure.page().getByRole('rowheader', { name: header, exact: true }) })
    .getByRole('cell')
    .first();

/** The figure a label names inside the balance band. */
const balanceFigure = (page: Page, label: string): Locator =>
  page
    .getByRole('region', { name: 'Tu balance' })
    .locator('dt', { hasText: new RegExp(`^${label}$`, 'u') })
    .locator('xpath=following-sibling::dd[1]');

async function openWith(page: Page, state: StubState, held: readonly Held[]): Promise<void> {
  await feedIs(page, state);
  await holding(page, held);
  await page.goto('/es');
}

const storedHistory = (page: Page): Promise<StoredHistory | null> =>
  page.evaluate((key): StoredHistory | null => {
    const raw = window.localStorage.getItem(key);
    return raw === null ? null : (JSON.parse(raw) as StoredHistory);
  }, HISTORY_KEY);

test.describe('the charts: values', () => {
  for (const state of ['partial', 'final'] as const) {
    test(`the ring holds the balance's figures (${state} feed)`, async ({ page }) => {
      await openWith(page, state, THREE);
      await expect(section(page)).toHaveAttribute('data-charts', 'known');
      await expect(section(page).getByRole('heading', { level: 2 })).toBeVisible();

      const ring = chart(page, 'ring');
      await expect(ring.getByRole('heading', { level: 3 })).toHaveText('Gastado frente a ganado');
      // With no donation, what was spent is what was played, so the ring's spent row equals the balance's played figure.
      await expect(amountOf(ring, 'Gastado')).toHaveText(await balanceFigure(page, 'Jugado').innerText());
      await expect(amountOf(ring, 'Ganado antes de impuestos')).toHaveText(
        await balanceFigure(page, 'Premios antes de impuestos').innerText()
      );
      await expect(amountOf(ring, 'Ganado tras impuestos')).toHaveText(await balanceFigure(page, 'Premios tras impuestos').innerText());
      // The band words the share ("… de lo gastado"); the ring and its table say the share alone.
      const share = (await balanceFigure(page, 'Recuperado').innerText()).replace(/\s*de lo gastado$/u, '');
      await expect(amountOf(ring, 'Recuperado')).toHaveText(share);
      await expect(ring.locator('[data-recovered]')).toHaveText(share);
      await expect(amountOf(ring, 'Gastado')).toHaveText('60,00 €');
    });
  }

  test('the ticket bars go best to worst, and the types table splits the prizes', async ({ page }) => {
    await openWith(page, 'final', THREE);

    const bars = chart(page, 'tickets').locator('button[data-ticket]');
    await expect(bars).toHaveCount(3);
    await expect(bars).toHaveText([/79432/u, /00002/u, /00001/u]);

    const types = chart(page, 'types');
    await expect(amountOf(types, 'Premios mayores')).toHaveText('400.000,00 €');
    await expect(amountOf(types, 'Reintegros')).toHaveText('20,00 €');
    await expect(amountOf(types, 'Pedrea')).toHaveText('0,00 €');
    await expect(types.locator('li[data-type]')).toHaveCount(2);
    await expect(types.locator('li[data-type="direct"]')).toBeVisible();
    await expect(types.locator('li[data-type="refund"]')).toBeVisible();
    await expect(types.locator('li[data-type="pedrea"]')).toHaveCount(0);
  });

  test('a set that won nothing says so instead of drawing empty bars', async ({ page }) => {
    await openWith(page, 'final', [{ number: '00001', wagerCents: 2000 }]);
    const types = chart(page, 'types');
    await expect(types.getByText(/Ninguno de tus números ha ganado/u)).toBeVisible();
    await expect(types.locator('li[data-type]')).toHaveCount(0);
    await expect(types.locator('button[aria-pressed]')).toHaveCount(0);
  });
});

test.describe('the charts: interaction', () => {
  test('a bar opens its detail by keyboard and closes again', async ({ page }) => {
    await openWith(page, 'final', THREE);
    const bar = page.locator('button[data-ticket="79432"]');
    const detail = page.locator('[data-ticket-detail="79432"]');

    await bar.focus();
    await expect(bar).toHaveAttribute('aria-expanded', 'false');
    await expect(detail).toHaveCount(0);

    await page.keyboard.press('Enter');
    await expect(bar).toHaveAttribute('aria-expanded', 'true');
    await expect(detail).toBeVisible();
    await expect(bar).toHaveAttribute('aria-controls', (await detail.getAttribute('id')) ?? 'missing');
    await expect(detail).toContainText('400.000,00 €');
    await expect(detail).toContainText('Primer premio');

    await page.keyboard.press('Enter');
    await expect(bar).toHaveAttribute('aria-expanded', 'false');
    await expect(detail).toHaveCount(0);
  });

  test('opening another bar closes the first, and a ticket without a prize says so', async ({ page }) => {
    await openWith(page, 'final', THREE);
    await page.locator('button[data-ticket="79432"]').click();
    await page.locator('button[data-ticket="00001"]').click();

    await expect(page.locator('button[data-ticket="79432"]')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('[data-ticket-detail="79432"]')).toHaveCount(0);
    await expect(page.locator('[data-ticket-detail="00001"]')).toContainText('Sin premio por ahora.');
  });

  test('"Ver como tabla" shows the table on screen and hides it again', async ({ page }) => {
    await openWith(page, 'final', THREE);
    const ring = chart(page, 'ring');
    const table = tableOf(ring);
    const toggle = ring.getByRole('button', { name: 'Ver como tabla' });
    const frame = ring.locator('[data-chart-table-frame]');

    // In the accessibility tree either way; on screen only once asked for.
    await expect(table).toHaveCount(1);
    await expect(page.getByRole('table', { name: 'Gastado frente a ganado' })).toHaveCount(1);
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    // Hidden is the clip of .visually-hidden on the table's frame, so the table never widens the page.
    await expect(frame).toHaveAttribute('data-chart-table-frame', 'hidden');
    await expect(frame).not.toHaveCSS('clip-path', 'none');

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(table).toBeVisible();
    await expect(frame).toHaveAttribute('data-chart-table-frame', 'shown');
    await expect(frame).toHaveCSS('clip-path', 'none');
    await expect(frame).toHaveCSS('position', 'static');

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(frame).not.toHaveCSS('clip-path', 'none');
  });
});

test.describe('the charts: layout', () => {
  test('at 320 px nothing scrolls sideways, with the tables hidden and with them shown', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await openWith(page, 'final', THREE);
    await expect(section(page)).toHaveAttribute('data-charts', 'known');
    const overflow = (): Promise<number> =>
      page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

    expect(await overflow()).toBeLessThanOrEqual(0);
    for (const toggle of await page.getByRole('button', { name: 'Ver como tabla' }).all()) await toggle.click();
    expect(await overflow()).toBeLessThanOrEqual(0);
  });

  test('at 320 px and 200 % text a shown table recomposes: every cell stays inside its figure', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await openWith(page, 'final', THREE);
    await expect(section(page)).toHaveAttribute('data-charts', 'known');
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%';
    });
    for (const toggle of await page.getByRole('button', { name: 'Ver como tabla' }).all()) await toggle.click();

    // The column headers are left to screen readers there (clipped), so the rows are what is seen.
    const outside = await page.evaluate(() =>
      [...document.querySelectorAll('figure[data-chart]')].flatMap(figure => {
        const box = figure.getBoundingClientRect();
        return [...figure.querySelectorAll('table[data-chart-table] tbody th, table[data-chart-table] td')]
          .filter(cell => cell.getBoundingClientRect().width > 1)
          .filter(cell => {
            const rect = cell.getBoundingClientRect();
            return rect.left < box.left - 0.5 || rect.right > box.right + 0.5;
          })
          .map(cell => cell.textContent);
      })
    );
    expect(outside).toEqual([]);
  });
});

test.describe('the charts: the morning history', () => {
  test('points are recorded as the totals change, survive a reload, and the table has one row each', async ({ page }) => {
    await feedIs(page, 'not-started');
    // 02592 ends in the refund's digit in both lists, and the final list adds a prize to it.
    await holding(page, [
      { number: '79432', wagerCents: 2000 },
      { number: '02592', wagerCents: 2000 }
    ]);
    await page.clock.install({ time: JUST_BEFORE_THE_DRAW });
    await page.goto('/es');
    await expect(section(page)).toHaveAttribute('data-charts', 'not-yet');
    expect(await storedHistory(page)).toBeNull();

    await feedIs(page, 'partial');
    await untilShown(page, () => expect(section(page)).toHaveAttribute('data-charts', 'known', { timeout: 500 }));
    await expect.poll(async () => (await storedHistory(page))?.points.length ?? 0).toBe(1);
    // One point is no line: the chart says why and has no table.
    await expect(tableOf(chart(page, 'history'))).toHaveCount(0);
    await expect(chart(page, 'history')).toContainText('se dibuja con cada premio');

    // The final list adds a prize to 02592: the totals change, so a second point.
    await feedIs(page, 'final');
    await untilShown(page, async () => {
      expect((await storedHistory(page))?.points.length ?? 0, 'points recorded').toBe(2);
    });
    const stored = await storedHistory(page);
    expect(stored?.year).toBe(DRAW_YEAR);
    const [first, second] = stored?.points ?? [];
    expect(second?.grossCents).toBeGreaterThan(first?.grossCents ?? Infinity);

    const rows = tableOf(chart(page, 'history')).locator('tbody tr');
    await expect(rows).toHaveCount(2);

    await page.reload();
    expect((await storedHistory(page))?.points).toEqual(stored?.points);
    await expect(tableOf(chart(page, 'history')).locator('tbody tr')).toHaveCount(2);
  });

  test('removing and restoring a ticket records no point: only a change of the draw does', async ({ page }) => {
    await feedIs(page, 'not-started');
    await holding(page, [
      { number: '79432', wagerCents: 2000 },
      { number: '11111', wagerCents: 2000 }
    ]);
    await page.clock.install({ time: JUST_BEFORE_THE_DRAW });
    await page.goto('/es');
    await feedIs(page, 'partial');
    await untilShown(page, () => expect(section(page)).toHaveAttribute('data-charts', 'known', { timeout: 500 }));
    await expect.poll(async () => (await storedHistory(page))?.points.length ?? 0).toBe(1);
    const recorded = (await storedHistory(page))?.points;

    await page.getByRole('button', { name: 'Quitar el número 79432' }).click();
    await page.getByRole('button', { name: 'Deshacer' }).click();
    await expect(page.locator('button[data-ticket="79432"]')).toBeVisible();
    await page.getByRole('button', { name: 'Quitar el número 79432' }).click();
    await expect(page.locator('button[data-ticket="79432"]')).toHaveCount(0);

    // Let the page's effects and a poll run before looking: a point written late is still a point.
    await page.clock.runFor(POLL_MS);
    await expect(page.locator('[data-status]')).toHaveAttribute('data-status', 'in_progress');
    expect((await storedHistory(page))?.points).toEqual(recorded);
    await expect(tableOf(chart(page, 'history'))).toHaveCount(0);
  });

  test("another year's stored history is replaced, not extended", async ({ page }) => {
    await feedIs(page, 'final');
    await holding(page, [{ number: '79432', wagerCents: 2000 }]);
    const old: StoredHistory = {
      year: 1999,
      points: [
        { at: '1999-12-22T09:30:00.000Z', grossCents: 100, netCents: 100 },
        { at: '1999-12-22T10:30:00.000Z', grossCents: 200, netCents: 200 }
      ]
    };
    await page.addInitScript(
      ([key, value]) => {
        if (window.localStorage.getItem(key) === null) window.localStorage.setItem(key, value);
      },
      [HISTORY_KEY, JSON.stringify(old)] as const
    );
    await page.goto('/es');

    await expect.poll(async () => (await storedHistory(page))?.year).toBe(DRAW_YEAR);
    const stored = await storedHistory(page);
    expect(stored?.points).toHaveLength(1);
    expect(stored?.points[0]?.grossCents).toBe(40_000_000);
    // The old year's two points are not drawn: one point is no line.
    await expect(tableOf(chart(page, 'history'))).toHaveCount(0);
  });
});

test.describe('the charts: before the draw, and without tickets', () => {
  test('before the draw the section says what will appear and shows no figures', async ({ page }) => {
    await openWith(page, 'not-started', THREE);
    await expect(section(page)).toHaveAttribute('data-charts', 'not-yet');
    await expect(section(page).getByRole('heading', { level: 2 })).toBeVisible();
    await expect(section(page)).toContainText('Cuando empiece el sorteo, aquí verás tus gráficos');
    await expect(page.locator('figure[data-chart]')).toHaveCount(0);
    await expect(page.locator('table[data-chart-table]')).toHaveCount(0);
    await expect(section(page)).not.toContainText('€');
  });

  test('with no tickets there is no charts section', async ({ page }) => {
    await openWith(page, 'final', []);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(section(page)).toHaveCount(0);
  });
});
