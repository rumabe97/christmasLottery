import { describe, expect, it } from 'vitest';
import { MAX_HISTORY_POINTS, parseHistory, pointsOf, recordPoint, serializeHistory } from './draw-history';
import type { DrawHistory } from './draw-history';

const AT = '2026-12-22T09:15:00.000Z';
const LATER = '2026-12-22T10:40:00.000Z';
const first = { at: AT, grossCents: 0, netCents: 0 };
const history: DrawHistory = { year: 2026, points: [first] };

describe('parseHistory', () => {
  it('reads back what was stored', () => {
    expect(parseHistory(serializeHistory(history))).toEqual(history);
  });

  it('is no history for nothing stored, broken JSON or a shape it does not know', () => {
    expect(parseHistory(null)).toBeNull();
    expect(parseHistory('{not json')).toBeNull();
    expect(parseHistory(JSON.stringify({ year: 2026, points: [{ ...first, grossCents: -1 }] }))).toBeNull();
    expect(parseHistory(JSON.stringify({ year: 2026, points: [{ ...first, at: 'this morning' }] }))).toBeNull();
    expect(parseHistory(JSON.stringify({ year: 2026, points: Array.from({ length: MAX_HISTORY_POINTS + 1 }, () => first) }))).toBeNull();
  });
});

describe('pointsOf', () => {
  it("gives the year's points, and none for another year or no history", () => {
    expect(pointsOf(history, 2026)).toEqual([first]);
    expect(pointsOf(history, 2027)).toEqual([]);
    expect(pointsOf(null, 2026)).toEqual([]);
  });
});

describe('recordPoint', () => {
  it('starts a history with the first totals it sees', () => {
    expect(recordPoint(null, 2026, { grossCents: 0, netCents: 0 }, AT)).toEqual(history);
  });

  it('adds a point when the totals change', () => {
    const next = recordPoint(history, 2026, { grossCents: 40_000_000, netCents: 32_800_000 }, LATER);
    expect(next?.points).toEqual([first, { at: LATER, grossCents: 40_000_000, netCents: 32_800_000 }]);
  });

  it('returns the same history when the totals have not changed, so nothing is written', () => {
    expect(recordPoint(history, 2026, { grossCents: 0, netCents: 0 }, LATER)).toBe(history);
  });

  it('adds a point when only the net changes', () => {
    expect(recordPoint(history, 2026, { grossCents: 0, netCents: 1 }, LATER)?.points).toHaveLength(2);
  });

  it("replaces another year's history", () => {
    expect(recordPoint(history, 2027, { grossCents: 0, netCents: 0 }, LATER)).toEqual({ year: 2027, points: [{ ...first, at: LATER }] });
  });

  it('drops the oldest points past the cap', () => {
    const full: DrawHistory = {
      year: 2026,
      points: Array.from({ length: MAX_HISTORY_POINTS }, (_, index) => ({ at: AT, grossCents: index, netCents: index }))
    };
    const next = recordPoint(full, 2026, { grossCents: 9_999, netCents: 9_999 }, LATER);
    expect(next?.points).toHaveLength(MAX_HISTORY_POINTS);
    expect(next?.points[0]?.grossCents).toBe(1);
    expect(next?.points.at(-1)?.grossCents).toBe(9_999);
  });
});
