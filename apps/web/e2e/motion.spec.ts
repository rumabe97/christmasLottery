import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { JUST_BEFORE_THE_DRAW, feedIs, holding, summaryOf, untilShown } from './support';
import type { Held } from './support';

// The living design (project 002, US4): amounts that count up, a burst when a held ticket wins in
// front of the person, the live preview of a typed number, the board ordered by winnings and the
// page laid out for a device that already holds tickets. The recorded draw gives 79432 the first
// prize and 00001 and 11111 nothing, so no date and no year is asserted.

const FIRST_PRIZE: readonly Held[] = [{ number: '79432', wagerCents: 2000 }];
const ORDER: readonly Held[] = [
  { number: '00001', wagerCents: 2000 },
  { number: '79432', wagerCents: 2000 },
  { number: '11111', wagerCents: 2000 }
];

/**
 * Starts watching before the page's scripts run, and leaves what it saw on <html>: a count or a
 * burst can be over before a test asks, and "it never appeared" is only proved by watching all
 * along. `data-seen-counting` and `data-seen-burst` say it happened; `data-seen-text-change` says
 * an amount's text was ever anything but what it first showed.
 */
async function watchMotion(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const mark = (name: string): void => {
      document.documentElement.dataset[name] = '';
    };
    new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'attributes' && record.target instanceof Element && record.target.hasAttribute('data-counting'))
          mark('seenCounting');
        for (const node of record.addedNodes) {
          if (node instanceof Element && (node.matches('[data-burst]') || node.querySelector('[data-burst]'))) mark('seenBurst');
        }
      }
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-counting'] });

    const first = new WeakMap<Element, string>();
    const sample = (): void => {
      for (const amount of document.querySelectorAll('[data-count-up]')) {
        const text = amount.textContent;
        const before = first.get(amount);
        if (before === undefined) first.set(amount, text);
        else if (before !== text) mark('seenTextChange');
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
}

const flag = (page: Page, name: 'counting' | 'burst' | 'text-change'): Promise<boolean> =>
  page.locator('html').evaluate((html, key) => html.hasAttribute(`data-seen-${key}`), name);

/** Animations still running on the document: what a person with motion reduced must never get. */
const runningAnimations = (page: Page): Promise<string[]> =>
  page.evaluate(() =>
    document
      .getAnimations()
      .filter(animation => animation.playState === 'running' || animation.pending)
      .map(animation => (animation instanceof CSSAnimation ? animation.animationName : animation.id || 'animation'))
  );

/** A held 79432 that goes from waiting to winning in front of the page, the clock moving the poll. */
async function winsInFrontOfThePage(page: Page): Promise<Locator> {
  await feedIs(page, 'not-started');
  await holding(page, FIRST_PRIZE);
  await page.clock.install({ time: JUST_BEFORE_THE_DRAW });
  await page.goto('/es');
  await expect(page.locator('article[data-state="pending"]')).toHaveCount(1);

  await feedIs(page, 'partial');
  const ticket = page.locator('article', { hasText: '79432' });
  await untilShown(page, () => expect(ticket).toHaveAttribute('data-state', 'won', { timeout: 500 }));
  return ticket;
}

// A CSS module hashes the class's name and keeps its end: the five boxes of the drawn number.
const DIGIT = '[class*="digit"]';
const numberField = (page: Page): Locator => page.getByRole('textbox', { name: /^Número/u });
const removeButtons = (page: Page): Locator => page.getByRole('button', { name: /^Quitar el número/u });
const removeNames = (page: Page): Promise<(string | null)[]> =>
  removeButtons(page).evaluateAll(buttons => buttons.map(button => button.getAttribute('aria-label')));
// The page has another form (the prizes typed by hand): the one that adds a ticket is the one with the number.
const ticketForm = (page: Page): Locator => page.locator('form').filter({ has: numberField(page) });
const board = (page: Page): Locator => page.locator('section[aria-labelledby="board-heading"]');

/** Whether the first element comes before the second in the document, which is the order Tab and a reader follow. */
async function comesBefore(first: Locator, second: Locator): Promise<boolean> {
  const later = await second.elementHandle();
  return first.evaluate((element, other) => Boolean(element.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING), later);
}

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('nothing counts, nothing bursts, nothing animates, and every amount is final at once', async ({ page }) => {
    await watchMotion(page);
    const ticket = await winsInFrontOfThePage(page);

    const band = page.getByRole('region', { name: 'Tu balance' });
    await expect(band.locator('dt', { hasText: /^Premios antes de impuestos$/u }).locator('xpath=following-sibling::dd[1]')).toHaveText(
      '400.000,00 €'
    );
    const amounts = page.locator('[data-count-up]');
    expect(await amounts.count()).toBeGreaterThan(0);
    for (const text of await amounts.allTextContents()) expect(text).toMatch(/^[+-]?[\d.]+,\d{2}\s€$/u);

    await expect(page.locator('[data-counting]')).toHaveCount(0);
    await expect(page.locator('[data-burst]')).toHaveCount(0, { timeout: 2000 });
    await expect(ticket).not.toHaveAttribute('data-celebrate', /.*/u);
    expect(await flag(page, 'counting')).toBe(false);
    // Reduced motion shortens an animation to an instant, which can still be ending in this frame: it must be over within a moment, never loop.
    await expect.poll(() => runningAnimations(page), { timeout: 2000 }).toEqual([]);
  });

  test('the caret of the live preview does not blink', async ({ page }) => {
    await feedIs(page, 'partial');
    await page.goto('/es');
    await numberField(page).focus();
    await expect(page.locator(`${DIGIT}[data-next]`)).toHaveCount(1);
    // Reduced motion shortens an animation to an instant, which can still be ending in this frame: it must be over within a moment, never loop.
    await expect.poll(() => runningAnimations(page), { timeout: 2000 }).toEqual([]);
  });
});

test.describe('normal motion', () => {
  test('a held ticket that wins in front of the page celebrates once, and the amounts are final at once', async ({ page }) => {
    await watchMotion(page);
    const ticket = await winsInFrontOfThePage(page);

    await expect.poll(() => flag(page, 'burst')).toBe(true);
    // The count is drawn over the final text: it is the positive control for the reduced-motion case.
    await expect.poll(() => flag(page, 'counting')).toBe(true);
    await expect(ticket).toHaveAttribute('data-state', 'won');

    const amounts = page.locator('[data-count-up]');
    expect(await amounts.count()).toBeGreaterThan(0);
    // Whatever frame a count is on, the text a reader, a live region and a test get is the final amount.
    const prizes = page
      .getByRole('region', { name: 'Tu balance' })
      .locator('dt', { hasText: /^Premios antes de impuestos$/u })
      .locator('xpath=following-sibling::dd[1]');
    await expect(prizes.locator('[data-count-up]')).toHaveText('400.000,00 €', { timeout: 500 });
    expect(await flag(page, 'text-change')).toBe(false);

    // It plays once: the burst takes itself away when it ends.
    await expect(page.locator('[data-burst]')).toHaveCount(0, { timeout: 10_000 });
    await expect(ticket).not.toHaveAttribute('data-celebrate', /.*/u);
  });

  test('a reload of a page whose ticket has already won does not celebrate it again', async ({ page }) => {
    await watchMotion(page);
    const ticket = await winsInFrontOfThePage(page);
    await expect.poll(() => flag(page, 'burst')).toBe(true);
    await expect(page.locator('[data-burst]')).toHaveCount(0, { timeout: 10_000 });

    await page.reload();
    await expect(ticket).toHaveAttribute('data-state', 'won');
    // Let the page settle past its first frames before saying nothing happened.
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await expect(page.locator('[data-burst]')).toHaveCount(0);
    await expect(ticket).not.toHaveAttribute('data-celebrate', /.*/u);
    expect(await flag(page, 'burst')).toBe(false);
  });
});

test.describe('the live preview', () => {
  test('typing 0, 7, 2 fills the digits in order and the caret moves to the next box', async ({ page }) => {
    await feedIs(page, 'not-started');
    await page.goto('/es');
    const digits = page.locator(DIGIT);
    const next = page.locator(`${DIGIT}[data-next]`);
    await expect(digits).toHaveCount(5);

    await numberField(page).focus();
    await expect(next).toHaveCount(1);
    await expect(digits.nth(0)).toHaveAttribute('data-next', 'true');

    const typed = ['0', '7', '2'];
    for (const [index, key] of typed.entries()) {
      await page.keyboard.press(key);
      const filled = typed.slice(0, index + 1);
      for (const [place, digit] of filled.entries()) await expect(digits.nth(place)).toHaveText(digit);
      for (let place = filled.length; place < 5; place++) await expect(digits.nth(place)).toHaveText('');
      await expect(next).toHaveCount(1);
      await expect(digits.nth(filled.length)).toHaveAttribute('data-next', 'true');
    }
    await expect(numberField(page)).toHaveValue('072');
  });
});

test.describe('the board ordered by winnings', () => {
  test('during the draw the first prize leads whatever order the tickets were added in', async ({ page }) => {
    await feedIs(page, 'partial');
    await holding(page, ORDER);
    await page.goto('/es');
    await expect(page.locator('article[data-state="won"]')).toHaveCount(1);

    await expect(removeButtons(page)).toHaveCount(3);
    // The button's visible text is the short word (and only an icon on a narrow card): its name is the label.
    expect(await removeNames(page)).toEqual(['Quitar el número 79432', 'Quitar el número 00001', 'Quitar el número 11111']);
  });

  test('before the draw the tickets keep the order they were added in', async ({ page }) => {
    await feedIs(page, 'not-started');
    await holding(page, ORDER);
    await page.goto('/es');
    await expect(removeButtons(page)).toHaveCount(3);
    expect(await removeNames(page)).toEqual(['Quitar el número 00001', 'Quitar el número 79432', 'Quitar el número 11111']);
  });
});

test.describe('a returning device', () => {
  test("with tickets stored, the board leads, the form follows it and Tab goes from the last ticket to the prizes' summary, the form's summary, then the number", async ({
    page
  }) => {
    await feedIs(page, 'not-started');
    await holding(page, ORDER);
    await page.goto('/es');

    await expect(page.locator('html')).toHaveAttribute('data-holding', '');
    const form = ticketForm(page);
    await expect(form).toHaveCount(1);
    await expect(removeButtons(page)).toHaveCount(3);
    expect(await comesBefore(board(page), form)).toBe(true);
    await expect(form).toBeVisible();

    await removeButtons(page).last().focus();
    await page.keyboard.press('Tab');
    await expect(summaryOf(page, 'prizes')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(summaryOf(page, 'form')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(numberField(page)).toBeFocused();
  });

  test('with no tickets, the form comes first and the page is not marked as a returning one', async ({ page }) => {
    await feedIs(page, 'not-started');
    await page.goto('/es');

    await expect(page.locator('html')).not.toHaveAttribute('data-holding', /.*/u);
    const form = ticketForm(page);
    await expect(form).toHaveCount(1);
    await expect(board(page)).toBeVisible();
    expect(await comesBefore(form, board(page))).toBe(true);
  });
});
