import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { FeedFiles } from '../src/feed-files';
import { defaultStartsAt, emptySnapshot, type DrawSnapshot } from '../src/draw';
import { EMPTY_SLOTS, type DrawSlots } from '../src/slots';

/** The recorded feed states, one directory each (public results; specs/001-live-checker T006). */
const FIXTURES_DIRECTORY = join(import.meta.dirname, '..', 'fixtures');

const readJson = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'));

export function fixtureNames(): string[] {
  return readdirSync(FIXTURES_DIRECTORY).sort();
}

/** One recorded state as the four files the feed serves; the current status only when recorded. */
export function readFixture(name: string): FeedFiles {
  const at = (file: string): string => join(FIXTURES_DIRECTORY, name, file);
  const files: FeedFiles = {
    list: readJson(at('LoteriaNavidad.json')),
    summary: readJson(at('LoteriaNavidadResumen.json')),
    status: readJson(at('LoteriaNavidadStatus.json'))
  };
  const current = at('LoteriaNavidadCurrentStatus.json');
  return existsSync(current) ? { ...files, currentStatus: readJson(current) } : files;
}

/** A snapshot of the 2026 draw in progress with only the given slots drawn, for unit tests. */
export function drawWith(slots: Partial<DrawSlots>, rest: Partial<DrawSnapshot> = {}): DrawSnapshot {
  return { ...emptySnapshot(2026, 'in_progress', defaultStartsAt(2026)), ...rest, slots: { ...EMPTY_SLOTS, ...slots } };
}

/** The draw year a fixture belongs to, from its directory name (navidad-2025-partial → 2025). */
export function fixtureYear(name: string): number {
  return Number(/\d{4}/u.exec(name)?.[0]);
}
