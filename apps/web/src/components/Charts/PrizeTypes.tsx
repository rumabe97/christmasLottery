import type { Ticket, TicketResult } from '@christmas-lottery/lottery-engine';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { formatEuros, formatPercent } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { fraction, typeRows } from '@/lib/chart-data';
import { Bars } from './Bars';
import { ChartFigure } from './ChartFigure';
import styles from './Charts.module.css';

interface PrizeTypesProps {
  tickets: readonly Ticket[];
  results: readonly TicketResult[];
  locale: Locale;
  text: Dictionary['charts'];
}

/** Where the winnings came from, by kind of prize, the largest first. The table lists all six. */
export function PrizeTypes({ tickets, results, locale, text }: PrizeTypesProps) {
  const rows = typeRows(tickets, results);
  const drawn = rows.filter(row => row.cents > 0);
  const max = drawn[0]?.cents ?? 0;
  const amount = (cents: number, share: number): string => `${formatEuros(cents, locale)} · ${formatPercent(share, locale)}`;

  return (
    <ChartFigure
      chart="types"
      title={text.types.title}
      showTable={text.showTable}
      empty={drawn.length === 0 ? text.types.empty : undefined}
      table={{
        columns: [text.types.type, text.types.amount, text.types.share],
        rows: rows.map(row => ({
          key: row.type,
          cells: [text.types.names[row.type], formatEuros(row.cents, locale), formatPercent(row.share, locale)]
        }))
      }}
    >
      <ul className={styles.rows}>
        {drawn.map(row => (
          <li key={row.type} className={styles.typeRow} data-type={row.type}>
            <span className={styles.rowHead}>
              <span className={styles.rowName}>{text.types.names[row.type]}</span>
              <span className={styles.rowFigures}>{amount(row.cents, row.share)}</span>
            </span>
            <Bars bars={[{ series: 'won', share: fraction(row.cents, max) }]} />
          </li>
        ))}
      </ul>
    </ChartFigure>
  );
}
