import { describe, expect, it } from 'vitest';
import { replay } from './replay';
import { readFixture } from '../scripts/fixtures';

describe('replay', () => {
  it('reproduces the official 2024 list for all 100,000 numbers', () => {
    const result = replay(readFixture('navidad-2024'), 2024);
    expect(result).toEqual({ ok: true, report: { status: 'final', numbers: 100_000, mismatches: [], pedrea: 1794, unreconciled: 0 } });
  });

  it('counts a number whose official total the rules do not give', () => {
    const files = readFixture('navidad-2024');
    const list = { ...(files.list as Record<string, unknown>), '72480': '1' };
    const result = replay({ ...files, list }, 2024);
    expect(result.ok && result.report).toMatchObject({ mismatches: ['72480'], unreconciled: 1 });
  });

  it('passes a refusal on', () => {
    expect(replay({ list: {}, summary: {}, status: {} }, 2024)).toEqual({ ok: false, reason: 'invalid_file' });
  });
});
