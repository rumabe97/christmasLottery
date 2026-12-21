import type { DrawSlots, SlotId, SlotRecord } from '@christmas-lottery/lottery-engine';
import { EMPTY_SLOTS, SLOT_IDS, slotRecord, ticketNumberSchema } from '@christmas-lottery/lottery-engine';

/** What is typed in each of the thirteen fields. */
export type SlotTexts = Record<SlotId, string>;
export type SlotError = 'format' | 'duplicate';
export type SlotErrors = Partial<Record<SlotId, SlotError>>;

/** The fields of a stored entry, empty where nothing is drawn. */
export function slotTexts(slots: DrawSlots | undefined): SlotTexts {
  const record = slotRecord(slots ?? EMPTY_SLOTS);
  const text = (id: SlotId): string => record[id] ?? '';
  return {
    first: text('first'),
    second: text('second'),
    third: text('third'),
    fourth1: text('fourth1'),
    fourth2: text('fourth2'),
    fifth1: text('fifth1'),
    fifth2: text('fifth2'),
    fifth3: text('fifth3'),
    fifth4: text('fifth4'),
    fifth5: text('fifth5'),
    fifth6: text('fifth6'),
    fifth7: text('fifth7'),
    fifth8: text('fifth8')
  };
}

function toSlots(record: SlotRecord): DrawSlots {
  return {
    first: record.first,
    second: record.second,
    third: record.third,
    fourth: [record.fourth1, record.fourth2],
    fifth: [record.fifth1, record.fifth2, record.fifth3, record.fifth4, record.fifth5, record.fifth6, record.fifth7, record.fifth8]
  };
}

/**
 * The prizes the fields hold, judged by the engine's rules: a field is empty or a five-digit
 * number, and a number is drawn once, so the second place it is typed in is the one refused.
 * Slots only when every field is right.
 */
export function checkManualEntry(texts: SlotTexts): { slots: DrawSlots | undefined; errors: SlotErrors } {
  const record = slotRecord(EMPTY_SLOTS);
  const errors: SlotErrors = {};
  const seen = new Set<string>();

  for (const id of SLOT_IDS) {
    const typed = texts[id].trim();
    if (typed === '') continue;
    const parsed = ticketNumberSchema.safeParse(typed);
    if (!parsed.success) errors[id] = 'format';
    else if (seen.has(parsed.data)) errors[id] = 'duplicate';
    else {
      seen.add(parsed.data);
      record[id] = parsed.data;
    }
  }

  return { slots: SLOT_IDS.some(id => errors[id] !== undefined) ? undefined : toSlots(record), errors };
}
