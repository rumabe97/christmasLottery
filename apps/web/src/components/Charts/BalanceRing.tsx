import type { Balance } from '@christmas-lottery/lottery-engine';
import { roundCents } from '@christmas-lottery/lottery-engine';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { formatEuros, formatPercent } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { MIN_SHARE, fraction } from '@/lib/chart-data';
import { ChartFigure } from './ChartFigure';
import { ChartLegend } from './ChartLegend';
import styles from './Charts.module.css';

interface BalanceRingProps {
  balance: Balance;
  locale: Locale;
  text: Dictionary['charts'];
}

const CENTRE = 60;
const OUTER = 52;
const INNER = 38;
// From 1.000 % up the share would cross the inner ring at its full size, in every language.
const LONG_RECOVERED = 10;

/** One ring's arc, from twelve o'clock clockwise; nothing at all for an empty share. */
function Arc({ radius, share, className }: { radius: number; share: number; className: string | undefined }) {
  if (share <= 0) return null;
  // A share too small to see (20 € against 400,000 €) still shows a sliver.
  const shown = Math.max(share, MIN_SHARE);
  return (
    <circle
      className={className}
      cx={CENTRE}
      cy={CENTRE}
      r={radius}
      pathLength={100}
      strokeDasharray={`${shown * 100} 100`}
      transform={`rotate(-90 ${CENTRE} ${CENTRE})`}
    />
  );
}

/**
 * Spent (played and any donation) against won before tax, as two rings on one scale: the larger
 * amount closes its ring.
 * The share recovered sits in the middle; the legend gives the amounts, the table all four.
 */
export function BalanceRing({ balance, locale, text }: BalanceRingProps) {
  const spent = balance.spentCents;
  const gross = roundCents(balance.grossCents);
  const net = roundCents(balance.netCents);
  const max = Math.max(spent, gross);
  const share = formatPercent(balance.recovered, locale);
  const euros = (cents: number): string => formatEuros(cents, locale);

  return (
    <ChartFigure
      chart="ring"
      title={text.ring.title}
      showTable={text.showTable}
      table={{
        columns: [text.ring.concept, text.ring.amount],
        rows: [
          { key: 'spent', cells: [text.ring.spent, euros(spent)] },
          { key: 'gross', cells: [text.ring.gross, euros(gross)] },
          { key: 'net', cells: [text.ring.net, euros(net)] },
          { key: 'recovered', cells: [text.ring.recovered, share] }
        ]
      }}
    >
      <div className={styles.ringBody}>
        <div className={styles.ring}>
          <svg className={styles.ringSvg} viewBox="0 0 120 120" aria-hidden="true">
            <circle className={styles.track} cx={CENTRE} cy={CENTRE} r={OUTER} />
            <circle className={styles.track} cx={CENTRE} cy={CENTRE} r={INNER} />
            <Arc radius={OUTER} share={fraction(spent, max)} className={styles.arcPlayed} />
            <Arc radius={INNER} share={fraction(gross, max)} className={styles.arcWon} />
          </svg>
          {/* The share alone: its word is in the legend beside the ring, so no language's word can cross the arc. */}
          <p className={styles.ringCentre} data-long={balance.recovered >= LONG_RECOVERED ? '' : undefined} data-recovered>
            {share}
          </p>
        </div>
        <ChartLegend
          items={[
            { key: 'spent', series: 'played', label: text.ring.spent, value: euros(spent) },
            { key: 'gross', series: 'won', label: text.ring.gross, value: euros(gross) },
            { key: 'net', label: text.ring.net, value: euros(net) },
            { key: 'recovered', label: text.ring.recovered, value: share }
          ]}
        />
      </div>
    </ChartFigure>
  );
}
