import { describe, expect, it } from 'vitest';
import { manualDrawSchema, mergeManual, type ManualDraw } from './manual';
import { EMPTY_SLOTS } from './slots';
import { drawWith } from '../scripts/fixtures';
import { defaultStartsAt, emptySnapshot } from './draw';

const manual: ManualDraw = {
  year: 2026,
  slots: { ...EMPTY_SLOTS, first: '11111', second: '22222' },
  savedAt: '2026-12-22T10:00:00.000Z'
};

describe('manualDrawSchema', () => {
  it('accepts a saved entry and refuses a malformed one', () => {
    expect(manualDrawSchema.safeParse(manual).success).toBe(true);
    expect(manualDrawSchema.safeParse({ ...manual, slots: { ...manual.slots, first: '1111' } }).success).toBe(false);
  });

  it('refuses a number typed in two slots, which would be paid twice', () => {
    expect(manualDrawSchema.safeParse({ ...manual, slots: { ...manual.slots, second: '11111' } }).success).toBe(false);
  });
});

describe('mergeManual', () => {
  it('is nothing with neither, and the hand entry alone without a feed', () => {
    expect(mergeManual(null, null, 2026)).toBeNull();
    expect(mergeManual(null, { ...manual, slots: EMPTY_SLOTS }, 2026)).toBeNull();
    expect(mergeManual(null, manual, 2026)?.snapshot).toMatchObject({
      year: 2026,
      status: 'in_progress',
      source: 'manual',
      updatedAt: manual.savedAt,
      slots: manual.slots
    });
  });

  it('keeps the feed as it is without a usable hand entry', () => {
    const feed = drawWith({ first: '11111' });
    expect(mergeManual(feed, null, 2026)).toEqual({ snapshot: feed, replaced: [] });
    expect(mergeManual(feed, { ...manual, year: 2025 }, 2026)).toEqual({ snapshot: feed, replaced: [] });
  });

  it('fills the empty feed slots by hand and says so', () => {
    const merged = mergeManual(drawWith({ first: '11111' }), manual, 2026);
    expect(merged?.snapshot.slots).toMatchObject({ first: '11111', second: '22222' });
    expect(merged?.snapshot.source).toBe('manual');
    expect(merged?.replaced).toEqual([]);
  });

  it('lets the feed win and lists where it replaced a different hand entry', () => {
    const merged = mergeManual(drawWith({ first: '11111', second: '99999' }), manual, 2026);
    expect(merged?.snapshot.slots).toMatchObject({ first: '11111', second: '99999' });
    expect(merged?.snapshot.source).toBe('feed');
    expect(merged?.replaced).toEqual(['second']);
  });

  it('treats a lagging not-started feed as in progress once a number is typed', () => {
    const feed = emptySnapshot(2026, 'not_started', defaultStartsAt(2026));
    expect(mergeManual(feed, manual, 2026)?.snapshot.status).toBe('in_progress');
    expect(mergeManual(drawWith({}, { status: 'final' }), manual, 2026)?.snapshot.status).toBe('final');
  });
});

describe('mergeManual — groups and the draw year', () => {
  const fifths = (...numbers: (string | null)[]) => [...numbers, ...Array<null>(8 - numbers.length).fill(null)] as const;
  const typedFifths = (...numbers: string[]): ManualDraw => ({
    ...manual,
    slots: { ...EMPTY_SLOTS, fifth: [...fifths(...numbers)] as ManualDraw['slots']['fifth'] }
  });

  it('confirms a 5th prize the feed holds in another position, never doubling it', () => {
    const feed = drawWith({ fifth: [...fifths('23112')] as ManualDraw['slots']['fifth'] });
    const merged = mergeManual(feed, typedFifths('60649', '23112'), 2026);
    expect(merged?.snapshot.slots.fifth.filter(slot => slot === '23112')).toHaveLength(1);
    expect(merged?.snapshot.slots.fifth).toContain('60649');
    expect(merged?.replaced).toEqual([]);
  });

  it('lets a number the feed drew in another prize win over the typed one', () => {
    const merged = mergeManual(drawWith({ first: '23112' }), typedFifths('23112'), 2026);
    expect(merged?.snapshot.slots.fifth).not.toContain('23112');
    expect(merged?.replaced).toEqual(['fifth1']);
  });

  it('gives way when the feed has filled every place of the prize', () => {
    const full = fifths('1', '2', '3', '4', '5', '6', '7', '8').map(n => (n === null ? null : n.padStart(5, '0')));
    const merged = mergeManual(drawWith({ fifth: full as ManualDraw['slots']['fifth'] }), typedFifths('99999'), 2026);
    expect(merged?.snapshot.source).toBe('feed');
    expect(merged?.replaced).toEqual(['fifth1']);
  });

  it("ignores last year's hand entry, with or without a feed", () => {
    expect(mergeManual(null, { ...manual, year: 2025 }, 2026)).toBeNull();
    const feed = drawWith({});
    expect(mergeManual(feed, manual, 2027)).toEqual({ snapshot: feed, replaced: [] });
  });
});

describe('mergeManual — an entry saved before the draw', () => {
  it('is ignored, with or without a feed, so a test the evening before never pays on the day', () => {
    const early: ManualDraw = { ...manual, savedAt: '2026-12-21T21:00:00.000Z' };
    expect(mergeManual(null, early, 2026)).toBeNull();
    const feed = drawWith({});
    expect(mergeManual(feed, early, 2026)).toEqual({ snapshot: feed, replaced: [] });
  });
});
