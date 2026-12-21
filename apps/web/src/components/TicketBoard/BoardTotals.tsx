import type { Totals } from '@christmas-lottery/lottery-engine';
import { roundCents } from '@christmas-lottery/lottery-engine';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { formatEuros, plural } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import styles from './TicketBoard.module.css';

interface BoardTotalsProps {
  totals: Totals;
  locale: Locale;
  text: Dictionary['totals'];
}

/** What every ticket on the board has won together, as the engine summed it. */
export function BoardTotals({ totals, locale, text }: BoardTotalsProps) {
  return (
    <div className={styles.totals}>
      <dl className={styles.sums}>
        <div>
          <dt>{text.gross}</dt>
          <dd>{formatEuros(roundCents(totals.grossCents), locale)}</dd>
        </div>
        <div>
          <dt>{text.net}</dt>
          <dd>{formatEuros(roundCents(totals.netCents), locale)}</dd>
        </div>
      </dl>
      <p className={styles.wonCount}>{plural(text.won, totals.won, locale)}</p>
      {totals.partial ? <p className={styles.mayGrow}>{text.mayGrow}</p> : null}
    </div>
  );
}
