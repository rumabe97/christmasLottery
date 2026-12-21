import type { HistoryPoint } from './draw-history';

/** The drawing box of the history chart, in SVG units; the SVG stretches it to its width. */
export const PLOT = { width: 300, height: 120 } as const;

export interface StepPaths {
  gross: string;
  net: string;
  /** The top of the scale: the largest gross total. */
  maxCents: number;
}

const round = (value: number): number => Math.round(value * 100) / 100;

/**
 * The two accumulated totals as steps: a total holds until the next point, then jumps, the way a
 * prize arrives. Time runs along the width; when every point shares one moment, they are spread
 * evenly so the steps still show.
 */
export function stepPaths(points: readonly HistoryPoint[]): StepPaths {
  const times = points.map(point => Date.parse(point.at));
  const start = times[0] ?? 0;
  const span = (times.at(-1) ?? 0) - start;
  const last = Math.max(points.length - 1, 1);
  const maxCents = Math.max(0, ...points.map(point => point.grossCents));
  const x = (index: number): number =>
    round(span > 0 ? (((times[index] ?? start) - start) / span) * PLOT.width : (index / last) * PLOT.width);
  const y = (cents: number): number => round(maxCents > 0 ? PLOT.height - (cents / maxCents) * PLOT.height : PLOT.height);
  const path = (key: 'grossCents' | 'netCents'): string =>
    points.map((point, index) => (index === 0 ? `M${x(0)} ${y(point[key])}` : `H${x(index)}V${y(point[key])}`)).join('');

  return { gross: path('grossCents'), net: path('netCents'), maxCents };
}
