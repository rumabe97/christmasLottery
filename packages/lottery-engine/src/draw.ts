import { z } from 'zod';
import { ticketNumberSchema } from './ticket';
import { EMPTY_SLOTS, drawSlotsSchema } from './slots';

export const DRAW_STATUSES = ['not_started', 'in_progress', 'finished', 'final'] as const;
export const drawStatusSchema = z.enum(DRAW_STATUSES);
export type DrawStatus = z.infer<typeof drawStatusSchema>;

/** How many pedrea prizes the programme has (SELAE, research § 1): more is not a real list. */
export const MAX_PEDREA = 1794;

/** Above this many numbers the rules cannot explain, the snapshot is refused (decision 0006). */
export const MAX_UNRECONCILED = 50;

const isSortedAndUnique = (numbers: readonly string[]): boolean => numbers.join() === [...new Set(numbers)].sort().join();

const numberSetSchema = (max: number) => z.array(ticketNumberSchema).max(max).refine(isSortedAndUnique, 'sorted and unique');

const dateTimeSchema = z.iso.datetime({ offset: true });

/** What the web app's draw route answers, and what every ticket is checked against. */
export const drawSnapshotSchema = z.object({
  year: z.int().min(2000).max(9999),
  status: drawStatusSchema,
  startsAt: dateTimeSchema,
  updatedAt: dateTimeSchema.nullable(),
  slots: drawSlotsSchema,
  pedrea: numberSetSchema(MAX_PEDREA),
  unreconciled: numberSetSchema(MAX_UNRECONCILED),
  source: z.enum(['feed', 'manual'])
});

export type DrawSnapshot = z.infer<typeof drawSnapshotSchema>;

/** The draw is held every 22 December from 09:00, Madrid time (SELAE). */
export function defaultStartsAt(year: number): string {
  return `${year}-12-22T09:00:00+01:00`;
}

/** A snapshot with nothing drawn: before the draw, or when the feed still holds another year. */
export function emptySnapshot(year: number, status: DrawStatus, startsAt: string): DrawSnapshot {
  return { year, status, startsAt, updatedAt: null, slots: EMPTY_SLOTS, pedrea: [], unreconciled: [], source: 'feed' };
}
