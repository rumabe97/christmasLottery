import type { Series } from './ChartLegend';
import styles from './Charts.module.css';

/** A mark too small to see still shows a sliver, so a 20 € bar beside a 400,000 € one is not lost. */
const MIN_SHARE = 0.01;
const ROW = 4;
const GAP = 2;

/**
 * One or more horizontal bars on a shared scale, one under the other, for a row of a chart.
 * Drawn only: the row's words carry the values.
 */
export function Bars({ bars }: { bars: readonly { series: Series; share: number }[] }) {
  const height = bars.length * ROW + (bars.length - 1) * GAP;

  return (
    <svg className={styles.bars} viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden="true" data-rows={bars.length}>
      {bars.map((bar, index) =>
        bar.share > 0 ? (
          <rect
            key={bar.series}
            className={`${styles.bar} ${styles.series}`}
            data-series={bar.series}
            x={0}
            y={index * (ROW + GAP)}
            width={Math.max(bar.share, MIN_SHARE) * 100}
            height={ROW}
          />
        ) : null
      )}
    </svg>
  );
}
