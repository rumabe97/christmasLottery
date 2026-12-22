import styles from './Charts.module.css';

/** The series a chart draws, each with its own colour and, for the net total, its own dash. */
export type Series = 'played' | 'won' | 'net';

interface LegendItem {
  key: string;
  /** The mark it names; none for a figure the chart does not draw. */
  series?: Series;
  label: string;
  value?: string;
}

/** What each colour means, in words, with the amount when the chart has one per series. */
export function ChartLegend({ items }: { items: readonly LegendItem[] }) {
  return (
    <dl className={styles.legend}>
      {items.map(item => (
        <div key={item.key} className={styles.series} data-series={item.series}>
          <dt>
            {item.series === undefined ? null : <span className={styles.swatch} aria-hidden="true" />}
            {item.label}
          </dt>
          {item.value === undefined ? null : <dd>{item.value}</dd>}
        </div>
      ))}
    </dl>
  );
}
