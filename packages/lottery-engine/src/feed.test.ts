import { describe, expect, it } from 'vitest';
import { parseFeed, type FeedResult } from './feed';
import type { FeedFiles } from './feed-files';
import { readFixture } from '../scripts/fixtures';

const final2025 = readFixture('navidad-2025');
const partial2025 = readFixture('navidad-2025-partial');
const notStarted2026 = readFixture('navidad-2026-not-started');

const summaryOf = (files: FeedFiles): Record<string, unknown> => ({ ...(files.summary as Record<string, unknown>) });
const listOf = (files: FeedFiles): Record<string, unknown> => ({ ...(files.list as Record<string, unknown>) });

const withSummary = (changes: Record<string, unknown>): FeedFiles => ({ ...final2025, summary: { ...summaryOf(final2025), ...changes } });

/** Numbers absent from the 2025 list, which the rules give nothing: their official total is 0. */
const unlisted = (count: number): string[] => {
  const list = listOf(final2025);
  const numbers: string[] = [];
  for (let value = 0; numbers.length < count; value += 1) if (!(String(value) in list)) numbers.push(String(value));
  return numbers;
};

const withExtraTotals = (count: number, euros: string): FeedFiles => ({
  ...final2025,
  list: { ...listOf(final2025), ...Object.fromEntries(unlisted(count).map(number => [number, euros])) }
});

const refusal = (result: FeedResult): string | null => (result.ok ? null : result.reason);

describe('parseFeed — a final list', () => {
  it('reads the 2025 final list: slots, pedrea, nothing unreconciled', () => {
    const result = parseFeed(final2025, 2025);
    if (!result.ok) throw new Error(result.reason);
    expect(result.snapshot).toMatchObject({
      year: 2025,
      status: 'final',
      startsAt: '2025-12-22T09:00:00+01:00',
      updatedAt: '2025-12-22T14:47:30.000Z',
      source: 'feed',
      unreconciled: []
    });
    expect(result.snapshot.slots.first).toBe('79432');
    expect(result.snapshot.slots.fifth[7]).toBe('18669');
    expect(result.snapshot.pedrea).toHaveLength(1793);
  });

  it('keeps leading zeros of a drawn number', () => {
    const result = parseFeed(withSummary({ numero13: 42 }), 2025);
    expect(result.ok && result.snapshot.slots.fifth[7]).toBe('00042');
  });
});

describe('parseFeed — a draw in progress', () => {
  it('reads the partial 2025 state: two empty slots, no unreconciled number', () => {
    const result = parseFeed(partial2025, 2025);
    if (!result.ok) throw new Error(result.reason);
    expect(result.snapshot.status).toBe('in_progress');
    expect(result.snapshot.slots.fifth.slice(6)).toEqual([null, null]);
    expect(result.snapshot.pedrea).toHaveLength(1605);
    expect(result.snapshot.unreconciled).toEqual([]);
  });

  it('lists up to 50 numbers the rules cannot explain', () => {
    const result = parseFeed(withExtraTotals(50, '30'), 2025);
    expect(result.ok && result.snapshot.unreconciled).toHaveLength(50);
  });
});

describe('parseFeed — the year check', () => {
  it('gives a not-started 2026 snapshot, never the 2025 numbers still in the files', () => {
    const result = parseFeed(notStarted2026, 2026);
    if (!result.ok) throw new Error(result.reason);
    expect(result.snapshot).toMatchObject({
      year: 2026,
      status: 'not_started',
      startsAt: '2026-12-22T09:00:00+01:00',
      updatedAt: null,
      pedrea: []
    });
    expect(
      Object.values(result.snapshot.slots)
        .flat()
        .every(slot => slot === null)
    ).toBe(true);
  });

  it("gives last year's files as not started for this year, with the default start", () => {
    const result = parseFeed(final2025, 2026);
    expect(result.ok && result.snapshot).toMatchObject({
      year: 2026,
      status: 'not_started',
      startsAt: '2026-12-22T09:00:00+01:00',
      pedrea: []
    });
  });

  it('ignores a summary of another year even when the current status says the draw runs', () => {
    const current = { year: 2026, status: 1, state: 'in_progress', drawDate: '2026-12-22T09:00:00+01:00', error: 0 };
    const result = parseFeed({ ...final2025, currentStatus: current }, 2026);
    expect(result.ok && result.snapshot).toMatchObject({ year: 2026, status: 'in_progress', updatedAt: null, pedrea: [] });
    expect(result.ok && result.snapshot.slots.first).toBeNull();
  });

  it('never takes a summary older than the draw for this draw, whatever its timestamp year', () => {
    const summary = { ...summaryOf(notStarted2026), timestamp: Date.parse('2026-12-20T12:00:00Z') / 1000 };
    const withoutCurrent: FeedFiles = { list: notStarted2026.list, status: notStarted2026.status, summary };
    expect(parseFeed(withoutCurrent, 2026)).toMatchObject({ ok: true, snapshot: { status: 'not_started', pedrea: [] } });
    const running = { year: 2026, status: 1, drawDate: '2026-12-22T09:00:00+01:00', error: 0 };
    const result = parseFeed({ ...withoutCurrent, currentStatus: running }, 2026);
    expect(result).toMatchObject({ ok: true, snapshot: { status: 'in_progress', pedrea: [] } });
    expect(result.ok && result.snapshot.slots.first).toBeNull();
  });

  it('refuses a malformed list even before the draw', () => {
    expect(refusal(parseFeed({ ...notStarted2026, list: { status: '0', '42': 'lots' } }, 2026))).toBe('invalid_file');
  });

  it('takes its status and start from the current status of the same year', () => {
    const current = { year: 2025, status: 2, drawDate: '2025-12-22T09:05:00+01:00' };
    const result = parseFeed({ ...final2025, currentStatus: current }, 2025);
    expect(result.ok && result.snapshot).toMatchObject({ status: 'finished', startsAt: '2025-12-22T09:05:00+01:00' });
  });
});

describe('parseFeed — anything invalid gives no snapshot', () => {
  it.each([
    ['a missing slot', withSummary({ numero5: undefined })],
    ['a slot out of range', withSummary({ numero1: 100_000 })],
    ['a slot below -1', withSummary({ numero1: -2 })],
    ['a summary reporting an error', withSummary({ error: 1 })],
    ['a malformed list', { ...final2025, list: { status: '4', '42': 'lots' } }],
    ['a malformed status file', { ...final2025, status: { status: 'final' } }],
    ['a malformed current status', { ...final2025, currentStatus: { year: 2025, status: 4 } }],
    ['no summary at all', { ...final2025, summary: null }]
  ])('refuses %s', (_, files) => {
    expect(refusal(parseFeed(files, 2025))).toBe('invalid_file');
  });

  it('refuses a status it does not know', () => {
    expect(refusal(parseFeed(withSummary({ status: 7 }), 2025))).toBe('unknown_status');
  });

  it('refuses a number drawn in two slots', () => {
    expect(refusal(parseFeed(withSummary({ numero13: 79432 }), 2025))).toBe('invalid_slots');
  });

  it('refuses more than 50 unreconciled numbers', () => {
    expect(refusal(parseFeed(withExtraTotals(51, '30'), 2025))).toBe('too_many_unreconciled');
  });

  it('refuses a pedrea longer than the programme', () => {
    // 2025 has 1,793 pedrea numbers: one more is the programme's 1,794, two more is one too many.
    expect(refusal(parseFeed(withExtraTotals(1, '1000'), 2025))).toBeNull();
    expect(refusal(parseFeed(withExtraTotals(2, '1000'), 2025))).toBe('invalid_snapshot');
  });
});
