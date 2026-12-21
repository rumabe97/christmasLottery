import { expect, it } from 'vitest';
import { replay } from '../src/replay';
import { fixtureNames, fixtureYear, readFixture } from './fixtures';

// The evaluator (specs/001-live-checker T008): every recorded feed state is replayed over all
// 100,000 numbers. A final list must be reproduced exactly; any other state is reported only.
// Run through Vitest (vitest.evaluate.config.ts) because the engine's sources import each
// other without extensions, which Node cannot run as they are.
for (const name of fixtureNames()) {
  it(name, () => {
    const result = replay(readFixture(name), fixtureYear(name));
    if (!result.ok) throw new Error(`${name}: no snapshot (${result.reason})`);
    const { report } = result;
    if (report.status === 'not_started') {
      console.log(`${name}: not started, nothing drawn to compare`);
      return;
    }
    console.log(
      `${name}: ${report.numbers} numbers, ${report.mismatches.length} mismatches ` +
        `(status ${report.status}, pedrea ${report.pedrea}, unreconciled ${report.unreconciled})`
    );
    if (report.status === 'final') expect(report.mismatches.slice(0, 20)).toEqual([]);
  });
}
