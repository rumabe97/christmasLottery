import type { DrawStatus } from '@christmas-lottery/lottery-engine';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { formatDrawClock, formatDrawTime, formatEuros } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import type { HistoryPoint } from '@/lib/draw-history';
import { PLOT, stepPaths } from '@/lib/chart-geometry';
import { ChartFigure } from './ChartFigure';
import { ChartLegend } from './ChartLegend';
import styles from './Charts.module.css';

interface HistoryLineProps {
  points: readonly HistoryPoint[];
  status: DrawStatus;
  locale: Locale;
  text: Dictionary['charts'];
}

/**
 * The accumulated totals over the morning, before and after tax, as this device recorded them
 * while the page was open (FR-007). Times are Madrid's, where the draw is held. Two points at
 * least, or it says why there is no line yet.
 */
export function HistoryLine({ points, status, locale, text }: HistoryLineProps) {
  const first = points[0];
  const last = points.at(-1);
  const waiting = status === 'in_progress' ? text.history.waiting : text.history.none;
  const { gross, net, maxCents } = stepPaths(points);
  const euros = (cents: number): string => formatEuros(cents, locale);

  return (
    <ChartFigure
      chart="history"
      title={text.history.title}
      showTable={text.showTable}
      empty={points.length < 2 ? waiting : undefined}
      table={{
        columns: [text.history.time, text.history.gross, text.history.net],
        rows: points.map((point, index) => ({
          key: `${point.at}-${index}`,
          cells: [formatDrawClock(point.at, locale), euros(point.grossCents), euros(point.netCents)]
        }))
      }}
    >
      <div className={styles.plot}>
        <span className={styles.plotTop}>{euros(maxCents)}</span>
        <svg className={styles.plotSvg} viewBox={`0 0 ${PLOT.width} ${PLOT.height}`} preserveAspectRatio="none" aria-hidden="true">
          <path className={`${styles.line} ${styles.series}`} data-series="won" d={gross} />
          <path className={`${styles.line} ${styles.series}`} data-series="net" d={net} />
        </svg>
        <span className={styles.plotTimes}>
          <span>{first ? formatDrawTime(first.at, locale) : null}</span>
          <span>{last ? formatDrawTime(last.at, locale) : null}</span>
        </span>
      </div>
      <ChartLegend
        items={[
          { key: 'gross', series: 'won', label: text.history.gross },
          { key: 'net', series: 'net', label: text.history.net }
        ]}
      />
    </ChartFigure>
  );
}
