import { describe, expect, it } from 'vitest';
import { PLOT, stepPaths } from './chart-geometry';

const at = (minutes: number): string => new Date(Date.UTC(2026, 11, 22, 8, minutes)).toISOString();

describe('stepPaths', () => {
  it('draws each total as steps across the time span, the largest gross at the top', () => {
    const paths = stepPaths([
      { at: at(0), grossCents: 0, netCents: 0 },
      { at: at(30), grossCents: 1000, netCents: 800 },
      { at: at(60), grossCents: 2000, netCents: 1600 }
    ]);
    expect(paths.maxCents).toBe(2000);
    expect(paths.gross).toBe(`M0 ${PLOT.height}H150V60H300V0`);
    expect(paths.net).toBe(`M0 ${PLOT.height}H150V72H300V24`);
  });

  it('spreads points that share one moment evenly, and keeps a flat zero on the floor', () => {
    const paths = stepPaths([
      { at: at(0), grossCents: 0, netCents: 0 },
      { at: at(0), grossCents: 0, netCents: 0 }
    ]);
    expect(paths.gross).toBe(`M0 ${PLOT.height}H300V${PLOT.height}`);
  });

  it('draws nothing for no points', () => {
    expect(stepPaths([])).toEqual({ gross: '', net: '', maxCents: 0 });
  });
});
