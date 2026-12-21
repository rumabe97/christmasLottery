import { describe, expect, it } from 'vitest';
import { FEED_FILES, feedFileUrl, madridYear, readDraw } from './draw-feed';

const BASE = 'https://feed.test/output/';

const notStarted: Record<string, unknown> = {
  [FEED_FILES.list]: { status: '0' },
  [FEED_FILES.summary]: {
    timestamp: 1_766_000_000,
    status: 0,
    ...Object.fromEntries(Array.from({ length: 13 }, (_, i) => [`numero${String(i + 1)}`, -1])),
    error: 0
  },
  [FEED_FILES.status]: { status: 0, error: 0 },
  [FEED_FILES.currentStatus]: { year: 2026, status: 0, drawDate: '2026-12-22T09:00:00+01:00', error: 0 }
};

const reader = (files: Record<string, unknown>) => (url: string) => Promise.resolve(files[url.slice(BASE.length)]);

describe('feedFileUrl', () => {
  it('joins a base with or without its slash', () => {
    expect(feedFileUrl(BASE, 'a.json')).toBe('https://feed.test/output/a.json');
    expect(feedFileUrl('https://feed.test/output', 'a.json')).toBe('https://feed.test/output/a.json');
  });
});

describe('madridYear', () => {
  it('is the year in Madrid, which turns an hour before UTC', () => {
    expect(madridYear(new Date('2026-12-31T23:30:00Z'))).toBe(2027);
    expect(madridYear(new Date('2026-12-22T08:00:00Z'))).toBe(2026);
  });
});

describe('readDraw', () => {
  it('reads the four files and parses them for the draw of this year', async () => {
    const result = await readDraw(reader(notStarted), BASE, new Date('2026-12-21T20:00:00Z'));
    expect(result).toMatchObject({ ok: true, snapshot: { year: 2026, status: 'not_started', startsAt: '2026-12-22T09:00:00+01:00' } });
  });

  it('still reads a feed without the current-status file', async () => {
    const files = { ...notStarted, [FEED_FILES.currentStatus]: undefined };
    const result = await readDraw(reader(files), BASE, new Date('2026-12-21T20:00:00Z'));
    expect(result.ok).toBe(true);
  });

  it('refuses a feed that lacks a file it needs', async () => {
    const files = { ...notStarted, [FEED_FILES.summary]: undefined };
    expect(await readDraw(reader(files), BASE, new Date('2026-12-21T20:00:00Z'))).toEqual({ ok: false, reason: 'invalid_file' });
  });
});
