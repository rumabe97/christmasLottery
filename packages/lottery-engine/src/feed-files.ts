import { z } from 'zod';

/**
 * The raw files of the community feed that republishes RTVE's results (research § 3). Each is
 * validated whole: a file that does not match gives no snapshot at all (product invariant 5).
 */

/** A prize slot: -1 until it is drawn, then the number as an integer (00042 arrives as 42). */
const feedSlotSchema = z.int().min(-1).max(99_999);

/** A file's own error flag: present and 0 in every recorded state; anything else is a failure. */
const noErrorSchema = z.literal(0).optional();

/** LoteriaNavidadResumen.json: the 13 top prizes by position, numero1 = 1st … numero13 = last 5th. */
export const feedSummarySchema = z.object({
  timestamp: z.int().nonnegative(),
  status: z.int(),
  numero1: feedSlotSchema,
  numero2: feedSlotSchema,
  numero3: feedSlotSchema,
  numero4: feedSlotSchema,
  numero5: feedSlotSchema,
  numero6: feedSlotSchema,
  numero7: feedSlotSchema,
  numero8: feedSlotSchema,
  numero9: feedSlotSchema,
  numero10: feedSlotSchema,
  numero11: feedSlotSchema,
  numero12: feedSlotSchema,
  numero13: feedSlotSchema,
  error: noErrorSchema
});

export type FeedSummary = z.infer<typeof feedSummarySchema>;

/**
 * LoteriaNavidad.json: every prized number (without its leading zeros) → its total per series
 * of 10 `décimos`, in whole euros, as a string; plus the key `status`, and since 2026 the key
 * `year` (seen live on the 2026 draw morning: refusing it left every device without results).
 */
export const feedListSchema = z.record(z.string().regex(/^(?:status|year|\d{1,5})$/u), z.string().regex(/^\d{1,12}$/u));

/** LoteriaNavidadStatus.json. */
export const feedStatusSchema = z.object({ status: z.int(), error: noErrorSchema });

/** LoteriaNavidadCurrentStatus.json: new in 2026; when present, its year is the feed's year. */
export const feedCurrentStatusSchema = z.object({
  year: z.int(),
  status: z.int(),
  drawDate: z.iso.datetime({ offset: true }),
  error: noErrorSchema
});

export type FeedCurrentStatus = z.infer<typeof feedCurrentStatusSchema>;

/** The files as fetched, unparsed. LoteriaNavidadCurrentStatus.json may be missing (before 2026). */
export interface FeedFiles {
  list: unknown;
  summary: unknown;
  status: unknown;
  currentStatus?: unknown;
}
