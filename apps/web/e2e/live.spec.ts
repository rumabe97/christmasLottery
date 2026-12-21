import { expect, test } from '@playwright/test';
import type { Page, Request } from '@playwright/test';

// The live draw (project 001, US1 and US2). The feed is the stub of e2e/feed-stub.mjs: a test
// selects the state it needs, and the page's own clock is moved instead of waiting 30 s.

const STUB = 'http://127.0.0.1:4999';
const STORAGE_KEY = 'christmas-lottery:tickets:v1';
const POLL_MS = 30_000;
// Ten minutes before the draw, in Madrid: inside the window where the page asks every 30 s.
// The draw's year is the current one in Madrid, as the app and the stub take it.
const YEAR = new Intl.DateTimeFormat('en', { timeZone: 'Europe/Madrid', year: 'numeric' }).format(new Date());
const JUST_BEFORE_THE_DRAW = new Date(`${YEAR}-12-22T08:50:00+01:00`);
const FRESH = 'public, s-maxage=15, stale-while-revalidate=15';

type StubState = 'not-started' | 'partial' | 'final' | 'down';

interface Held {
  number: string;
  wagerCents: number;
}

async function feedIs(page: Page, name: StubState): Promise<void> {
  const response = await page.request.post(`${STUB}/__state?name=${name}`);
  expect(response.ok()).toBe(true);
}

/** Tickets as the device would already hold them, put in place before the page's scripts run. */
async function holding(page: Page, tickets: readonly Held[]): Promise<void> {
  const stored = tickets.map((ticket, index) => ({ id: `held-${String(index)}`, ...ticket }));
  await page.addInitScript(
    ([key, value]) => {
      if (window.localStorage.getItem(key) === null) window.localStorage.setItem(key, value);
    },
    [STORAGE_KEY, JSON.stringify(stored)] as const
  );
}

/** Every request the page makes, to prove afterwards what it did not send. */
function recordRequests(page: Page): Request[] {
  const seen: Request[] = [];
  page.on('request', request => seen.push(request));
  return seen;
}

function drawRequests(seen: readonly Request[]): number {
  return seen.filter(request => new URL(request.url()).pathname === '/api/draw').length;
}

/**
 * The page's clock moves, one poll at a time, until what the test expects is on screen: a
 * deadline, not a fixed number of polls, since a poll's answer lands a moment after its timer
 * fires. The page asks with `cache: 'no-store'`, so no poll is answered from the browser's cache.
 */
async function untilShown(page: Page, shown: () => Promise<void>, firstWaitMs = POLL_MS): Promise<void> {
  await page.clock.runFor(firstWaitMs);
  await expect(async () => {
    await page.clock.runFor(POLL_MS);
    await shown();
  }).toPass({ timeout: 20_000 });
}

test.describe('the live draw', () => {
  test('before the draw: a band with the start, tickets waiting and no prize lines', async ({ page }) => {
    await feedIs(page, 'not-started');
    await holding(page, [{ number: '79432', wagerCents: 2000 }]);
    await page.goto('/es');

    await expect(page.getByText('El sorteo empieza el 22 de diciembre a las 09:00')).toBeVisible();
    await expect(page.locator('[data-status]')).toHaveAttribute('data-status', 'not_started');
    const ticket = page.locator('article[data-state="pending"]');
    await expect(ticket).toHaveCount(1);
    await expect(ticket).toContainText('Esperando al sorteo');
    await expect(ticket).not.toContainText('Premios por décimo');
    await expect(page.getByText('Primer premio')).toHaveCount(0);
    await expect(page.getByText('Resultados provisionales, no oficiales.')).toHaveCount(0);
  });

  test('while it runs: a held ticket wins without a reload, and the share of an approximation shows', async ({ page }) => {
    await feedIs(page, 'not-started');
    await holding(page, [
      { number: '79432', wagerCents: 2000 },
      { number: '79433', wagerCents: 500 }
    ]);
    await page.clock.install({ time: JUST_BEFORE_THE_DRAW });
    await page.goto('/es');
    await expect(page.locator('[data-status]')).toHaveAttribute('data-status', 'not_started');

    await feedIs(page, 'partial');
    await untilShown(page, () => expect(page.locator('[data-status]')).toHaveAttribute('data-status', 'in_progress', { timeout: 500 }));
    const answer = await page.request.get('/api/draw');
    expect(answer.status()).toBe(200);
    expect(answer.headers()['cache-control']).toBe(FRESH);
    await expect(page.getByText('El sorteo está en marcha')).toBeVisible();
    await expect(page.getByText(/Actualizado a las \d{2}:\d{2}/u)).toBeVisible();
    await expect(page.getByText('Resultados provisionales, no oficiales.')).toBeVisible();

    const first = page.locator('article', { hasText: '79432' });
    await expect(first).toHaveAttribute('data-state', 'won');
    await expect(first).toContainText('Primer premio');
    await expect(first).toContainText('400.000,00 €');
    await expect(first).toContainText('Neto, tras la retención');
    await expect(first).toContainText('328.000,00 €');

    const near = page.locator('article', { hasText: '79433' });
    await expect(near).toHaveAttribute('data-state', 'won');
    // A quarter of a `décimo`: 500,00 € of the approximation (2.000 € a `décimo`) plus 25,00 € of the centena.
    await expect(near).toContainText('Aproximación al primer premio');
    await expect(near).toContainText('Te corresponde');
    await expect(near).toContainText('525,00 €');

    await expect(page.locator('[aria-live="polite"]')).toContainText('ha ganado');
    await expect(page.getByText('Puede subir mientras siga el sorteo.')).toBeVisible();
    await expect(page.getByText('2 números premiados')).toBeVisible();
  });

  test('when it ends: the list is complete, a losing number says so, and nobody asks again', async ({ page }) => {
    await feedIs(page, 'partial');
    await holding(page, [
      { number: '79432', wagerCents: 2000 },
      { number: '00001', wagerCents: 2000 }
    ]);
    await page.clock.install();
    const seen = recordRequests(page);
    await page.goto('/es');
    await expect(page.locator('[data-status]')).toHaveAttribute('data-status', 'in_progress');

    await feedIs(page, 'final');
    await untilShown(page, () => expect(page.getByText('El sorteo ha terminado · lista completa')).toBeVisible({ timeout: 500 }));
    await expect(page.locator('article', { hasText: '00001' })).toContainText('Sin premio');
    await expect(page.locator('article', { hasText: '79432' })).toContainText('400.000,00 €');
    await expect(page.getByText('Resultados provisionales, no oficiales.')).toBeVisible();
    await expect(page.getByText('Puede subir mientras siga el sorteo.')).toHaveCount(0);
    // Only the first prize pays: the totals are that ticket's gross and net.
    await expect(page.locator('dt', { hasText: /^Premios$/u }).locator('xpath=following-sibling::dd')).toHaveText('400.000,00 €');
    await expect(page.locator('dt', { hasText: /^Neto$/u }).locator('xpath=following-sibling::dd')).toHaveText('328.000,00 €');
    await expect(page.getByText('1 número premiado')).toBeVisible();

    const before = drawRequests(seen);
    await page.clock.runFor(10 * POLL_MS);
    expect(drawRequests(seen)).toBe(before);
  });

  test('a hidden tab asks nothing, and a tab that comes back asks at once', async ({ page }) => {
    await feedIs(page, 'partial');
    await holding(page, [{ number: '79432', wagerCents: 2000 }]);
    await page.clock.install();
    const seen = recordRequests(page);
    await page.goto('/es');
    await expect(page.locator('[data-status]')).toHaveAttribute('data-status', 'in_progress');

    const show = (state: 'hidden' | 'visible'): Promise<void> =>
      page.evaluate(visibility => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibility });
        document.dispatchEvent(new Event('visibilitychange'));
      }, state);

    await show('hidden');
    const whileHidden = drawRequests(seen);
    await page.clock.runFor(10 * POLL_MS);
    expect(drawRequests(seen)).toBe(whileHidden);

    await show('visible');
    await expect.poll(() => drawRequests(seen), { timeout: 5000 }).toBeGreaterThan(whileHidden);
  });

  test('a feed that is down: the route says 503, the band says so, and the last good results stay', async ({ page }) => {
    await feedIs(page, 'partial');
    await holding(page, [{ number: '79432', wagerCents: 2000 }]);
    await page.clock.install();
    await page.goto('/es');
    const ticket = page.locator('article', { hasText: '79432' });
    await expect(ticket).toContainText('400.000,00 €');

    await feedIs(page, 'down');
    const answer = await page.request.get('/api/draw');
    expect(answer.status()).toBe(503);
    expect(answer.headers()['cache-control']).toBe('no-store');
    expect(await answer.json()).toEqual({ code: 'draw_unavailable' });

    await untilShown(page, () =>
      expect(page.getByText('Ahora mismo no podemos leer los resultados. Lo seguimos intentando.')).toBeVisible({ timeout: 500 })
    );
    await expect(page.locator('[data-unavailable]')).toHaveCount(1);
    await expect(ticket).toContainText('400.000,00 €');
    await expect(page.getByText('Resultados provisionales, no oficiales.')).toBeVisible();

    await feedIs(page, 'partial');
    await untilShown(page, () => expect(page.locator('[data-unavailable]')).toHaveCount(0, { timeout: 500 }));
  });

  test('privacy: nothing the page sends carries a ticket number or a body', async ({ page }) => {
    await feedIs(page, 'not-started');
    await holding(page, [
      { number: '79432', wagerCents: 2000 },
      { number: '79433', wagerCents: 500 }
    ]);
    await page.clock.install({ time: JUST_BEFORE_THE_DRAW });
    const seen = recordRequests(page);
    await page.goto('/es');
    await feedIs(page, 'partial');
    await untilShown(page, () => expect(page.locator('article', { hasText: '79432' })).toContainText('400.000,00 €', { timeout: 500 }));
    await page.getByLabel('Número', { exact: true }).fill('12345');
    await page.getByLabel('Importe jugado (€)').fill('5');
    await page.getByRole('button', { name: 'Añadir décimo' }).click();
    await expect(page.locator('article', { hasText: '12345' })).toBeVisible();
    await page.clock.runFor(POLL_MS);

    expect(drawRequests(seen)).toBeGreaterThan(1);
    for (const request of seen) {
      expect(request.postData(), request.url()).toBeNull();
      expect(request.url()).not.toMatch(/79432|79433|12345/u);
    }
  });
});
