import { PRIZE_CATEGORIES, PRIZE_PER_DECIMO_CENTS, type PrizeCategory } from './prizes';
import type { DrawSlot, DrawSlots } from './slots';
import type { DrawSnapshot } from './draw';

export interface PrizeLine {
  category: PrizeCategory;
  perDecimoCents: number;
}

/** What checkNumber needs of a snapshot. */
export type DrawPrizes = Pick<DrawSnapshot, 'slots' | 'pedrea'>;

/** Every number of the draw, 00000–99999. */
export const NUMBER_COUNT = 100_000;

/** The three prizes with approximations, hundreds and endings (SELAE's programme). */
const MAJOR_PRIZES = [
  { slot: 'first', approx: 'approx_first', hundred: 'hundred_first', ending: 'ending_first' },
  { slot: 'second', approx: 'approx_second', hundred: 'hundred_second', ending: 'ending_second' },
  { slot: 'third', approx: 'approx_third', hundred: 'hundred_third', ending: 'ending_third' }
] as const;

const numberOf = (slot: DrawSlot): number | null => (slot === null ? null : Number(slot));

/**
 * The approximations are the numbers directly before and after the prize; the list wraps,
 * so 99999 and 00000 are neighbours (SELAE's programme, research § 2).
 */
const isNeighbour = (number: number, prize: number): boolean =>
  number === (prize + 1) % NUMBER_COUNT || number === (prize + NUMBER_COUNT - 1) % NUMBER_COUNT;

/** The same first three digits as the prize, but not the prize itself (research § 2). */
const isSameHundred = (number: number, prize: number): boolean => number !== prize && Math.floor(number / 100) === Math.floor(prize / 100);

/** The same last two digits as the prize, but not the prize itself (research § 2). */
const isSameEnding = (number: number, prize: number): boolean => number !== prize && number % 100 === prize % 100;

function majorHits(number: number, slots: DrawSlots): PrizeCategory[] {
  const hits: PrizeCategory[] = [];
  for (const major of MAJOR_PRIZES) {
    const prize = numberOf(slots[major.slot]);
    if (prize === null) continue;
    if (number === prize) hits.push(major.slot);
    if (isNeighbour(number, prize)) hits.push(major.approx);
    if (isSameHundred(number, prize)) hits.push(major.hundred);
    if (isSameEnding(number, prize)) hits.push(major.ending);
  }
  return hits;
}

/** The 4th prizes carry a hundred; the 5th prizes carry nothing else (research § 2). */
function minorHits(number: number, slots: DrawSlots): PrizeCategory[] {
  const hits: PrizeCategory[] = [];
  for (const prize of slots.fourth.map(numberOf)) {
    if (prize === number) hits.push('fourth');
    if (prize !== null && isSameHundred(number, prize)) hits.push('hundred_fourth');
  }
  for (const prize of slots.fifth.map(numberOf)) if (prize === number) hits.push('fifth');
  return hits;
}

/** The refund: the same last digit as the 1st prize, but not the 1st itself (research § 2). */
function refundHits(number: number, slots: DrawSlots): PrizeCategory[] {
  const first = numberOf(slots.first);
  return first !== null && number !== first && number % 10 === first % 10 ? ['refund'] : [];
}

/** One line per category, in the programme's order; two hits in one category add up. */
function toLines(hits: readonly PrizeCategory[]): PrizeLine[] {
  return PRIZE_CATEGORIES.flatMap(category => {
    const count = hits.filter(hit => hit === category).length;
    return count === 0 ? [] : [{ category, perDecimoCents: count * PRIZE_PER_DECIMO_CENTS[category] }];
  });
}

/**
 * Everything a number wins per décimo. Every category is derived from the 13 top prizes except
 * the pedrea, which the snapshot lists (decision 0006). Categories add up; an empty slot adds
 * nothing.
 */
export function checkNumber(number: string, draw: DrawPrizes): PrizeLine[] {
  const value = Number(number);
  const hits = [...majorHits(value, draw.slots), ...minorHits(value, draw.slots), ...refundHits(value, draw.slots)];
  if (draw.pedrea.includes(number)) hits.push('pedrea');
  return toLines(hits);
}

/** The sum of a number's lines, per décimo. */
export function perDecimoTotal(lines: readonly PrizeLine[]): number {
  return lines.reduce((total, line) => total + line.perDecimoCents, 0);
}
