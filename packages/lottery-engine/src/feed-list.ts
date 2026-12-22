import { feedListSchema } from './feed-files';

/** Ten décimos make a series; the list's totals are per series (research § 3). */
const DECIMOS_PER_SERIES = 10;
const CENTS_PER_EURO = 100;

/**
 * The feed's list as five-digit number → official total per décimo in cents (euros × 100 / 10),
 * or null when the file is not a valid list.
 */
export function readFeedList(raw: unknown): Map<string, number> | null {
  const parsed = feedListSchema.safeParse(raw);
  if (!parsed.success) return null;
  const totals = new Map<string, number>();
  for (const [key, euros] of Object.entries(parsed.data)) {
    if (key === 'status' || key === 'year') continue;
    totals.set(key.padStart(5, '0'), (Number(euros) * CENTS_PER_EURO) / DECIMOS_PER_SERIES);
  }
  return totals;
}
