import { expect } from '@playwright/test';
import type { Locator, Page, Request } from '@playwright/test';

// What the suites about the draw share: the feed stub's state, the tickets a device already
// holds, the requests a page makes, and the page's clock. The stub is e2e/feed-stub.mjs.

const STUB = 'http://127.0.0.1:4999';
export const STORAGE_KEY = 'christmas-lottery:tickets:v1';
export const POLL_MS = 30_000;
// Ten minutes before the draw, in Madrid: inside the window where the page asks every 30 s.
// The draw's year is the current one in Madrid, as the app and the stub take it.
const YEAR = new Intl.DateTimeFormat('en', { timeZone: 'Europe/Madrid', year: 'numeric' }).format(new Date());
export const JUST_BEFORE_THE_DRAW = new Date(`${YEAR}-12-22T08:50:00+01:00`);
// An hour into the draw: what is typed by hand from then on counts (an entry saved before the
// start is ignored, so a test the evening before never pays on the day).
export const DURING_THE_DRAW = new Date(`${YEAR}-12-22T10:00:00+01:00`);
export const FRESH = 'public, s-maxage=15, stale-while-revalidate=15';

export type StubState = 'not-started' | 'partial' | 'final' | 'down';

export interface Held {
  number: string;
  wagerCents: number;
  /** Left out, as a ticket stored before donations existed has none. */
  donationCents?: number;
  /** Left out, as a ticket stored before copies existed has none: it counts as one. */
  copies?: number;
}

export async function feedIs(page: Page, name: StubState): Promise<void> {
  const response = await page.request.post(`${STUB}/__state?name=${name}`);
  expect(response.ok()).toBe(true);
}

/** Tickets as the device would already hold them, put in place before the page's scripts run. */
export async function holding(page: Page, tickets: readonly Held[]): Promise<void> {
  const stored = tickets.map((ticket, index) => ({ id: `held-${String(index)}`, ...ticket }));
  await page.addInitScript(
    ([key, value]) => {
      if (window.localStorage.getItem(key) === null) window.localStorage.setItem(key, value);
    },
    [STORAGE_KEY, JSON.stringify(stored)] as const
  );
}

/** Every request the page makes, to prove afterwards what it did not send. */
export function recordRequests(page: Page): Request[] {
  const seen: Request[] = [];
  page.on('request', request => seen.push(request));
  return seen;
}

export function drawRequests(seen: readonly Request[]): number {
  return seen.filter(request => new URL(request.url()).pathname === '/api/draw').length;
}

/**
 * The page's clock moves, one poll at a time, until what the test expects is on screen: a
 * deadline, not a fixed number of polls, since a poll's answer lands a moment after its timer
 * fires. The page asks with `cache: 'no-store'`, so no poll is answered from the browser's cache.
 */
export async function untilShown(page: Page, shown: () => Promise<void>, firstWaitMs = POLL_MS): Promise<void> {
  await page.clock.runFor(firstWaitMs);
  await expect(async () => {
    await page.clock.runFor(POLL_MS);
    await shown();
  }).toPass({ timeout: 20_000 });
}

export const band = (page: Page): Locator => page.getByRole('region', { name: 'Tu balance' });
export const board = (page: Page): Locator => page.getByRole('region', { name: 'Mis décimos' });
/** The amount beside a label in the balance band. */
export const figure = (page: Page, label: string): Locator =>
  band(page)
    .locator('dt', { hasText: new RegExp(`^${label}$`, 'u') })
    .locator('xpath=following-sibling::dd[1]');
export const cards = (page: Page, number: string): Locator => board(page).getByRole('listitem').filter({ hasText: number });
/** The amount beside a label inside a card's facts or prizes. */
export const inCard = (card: Locator, label: string): Locator =>
  card.locator('dt', { hasText: new RegExp(`^${label}$`, 'u') }).locator('xpath=following-sibling::dd[1]');
export const ticketsStored = (page: Page): Promise<string | null> => page.evaluate(key => window.localStorage.getItem(key), STORAGE_KEY);

export const ZONES_KEY = 'christmas-lottery:zones:v1';
/** One of the page's folding zones, a <details> named by data-zone. */
export const zone = (page: Page, id: string): Locator => page.locator(`details[data-zone="${id}"]`);
/** The zone's summary, the one control that folds and unfolds it. */
export const summaryOf = (page: Page, id: string): Locator => zone(page, id).locator('> summary');
/** What the zone holds; hidden while it is folded. */
export const bodyOf = (page: Page, id: string): Locator => zone(page, id).locator('> div');
