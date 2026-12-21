import { z } from 'zod';

/**
 * The totals over the morning, kept on this device while the page is open during the draw
 * (spec 002, FR-007; data-model § HistoryPoint). Pure: the hook that records and the chart that
 * draws both read their rules from here.
 */

/** Where the history lives on this device. The version moves when the stored shape changes. */
export const HISTORY_STORAGE_KEY = 'christmas-lottery:history:v1';

/** The most points kept: a draw has about 1,800 prizes, but the totals of a few tickets change far less often. */
export const MAX_HISTORY_POINTS = 500;

const cents = z.number().int().nonnegative();
const pointSchema = z.object({ at: z.iso.datetime(), grossCents: cents, netCents: cents });
const historySchema = z.object({ year: z.number().int(), points: z.array(pointSchema).max(MAX_HISTORY_POINTS) });

export type HistoryPoint = z.infer<typeof pointSchema>;
export type DrawHistory = z.infer<typeof historySchema>;

/** The totals a point records, in whole cents as they are shown. */
export type HistoryTotals = Pick<HistoryPoint, 'grossCents' | 'netCents'>;

/**
 * The history a stored value holds. Validated, never trusted: a value that is unreadable or of
 * another shape is no history, not a broken chart.
 */
export function parseHistory(raw: string | null): DrawHistory | null {
  if (raw === null) return null;

  try {
    const parsed = historySchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function serializeHistory(history: DrawHistory): string {
  return JSON.stringify(history);
}

/** The points of one draw's year: another year's history is not this morning's. */
export function pointsOf(history: DrawHistory | null, year: number): readonly HistoryPoint[] {
  return history?.year === year ? history.points : [];
}

/**
 * The history with the totals of this moment added — or the very same object when they equal the
 * last point's, so a caller knows there is nothing to write. Another year's history is replaced,
 * and the oldest points are dropped past the cap.
 */
export function recordPoint(history: DrawHistory | null, year: number, totals: HistoryTotals, at: string): DrawHistory | null {
  const points = pointsOf(history, year);
  const last = points.at(-1);
  if (last?.grossCents === totals.grossCents && last.netCents === totals.netCents) return history;
  const point = { at, grossCents: totals.grossCents, netCents: totals.netCents };
  return { year, points: [...points, point].slice(-MAX_HISTORY_POINTS) };
}
