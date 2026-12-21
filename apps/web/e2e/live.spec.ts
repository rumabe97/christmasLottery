import { expect, test } from '@playwright/test';
import { FRESH, JUST_BEFORE_THE_DRAW, POLL_MS, drawRequests, feedIs, holding, recordRequests, untilShown } from './support';

// The live draw (project 001, US1 and US2). Each test selects the stub's state it needs, and the
// page's own clock is moved instead of waiting 30 s.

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
    await expect(page.getByRole('list').getByText('Primer premio')).toHaveCount(0);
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

    await expect(page.locator('[data-announcer]')).toContainText('ha ganado');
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
    await expect(page.locator('dt', { hasText: /^Premios antes de impuestos$/u }).locator('xpath=following-sibling::dd')).toHaveText(
      '400.000,00 €'
    );
    await expect(page.locator('dt', { hasText: /^Premios tras impuestos$/u }).locator('xpath=following-sibling::dd')).toHaveText(
      '328.000,00 €'
    );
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
