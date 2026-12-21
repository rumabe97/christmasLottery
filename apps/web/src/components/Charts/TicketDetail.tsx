import type { Dictionary } from '@/i18n/dictionaries/es';
import { fill, formatEuros, formatSignedEuros } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import type { TicketRow } from '@/lib/chart-data';
import styles from './Charts.module.css';

interface TicketDetailProps {
  id: string;
  row: TicketRow;
  locale: Locale;
  text: Dictionary['charts']['tickets'];
  prizes: Dictionary['prize'];
}

/** What one picked bar stands for: the ticket's figures and the prizes it won, by name. */
export function TicketDetail({ id, row, locale, text, prizes }: TicketDetailProps) {
  const names = new Intl.ListFormat(locale, { type: 'conjunction' }).format(row.categories.map(category => prizes[category]));

  return (
    <div id={id} className={styles.detail} data-ticket-detail={row.number}>
      <p className={styles.detailTitle}>{fill(text.detail, { number: row.number })}</p>
      <dl className={styles.detailFigures}>
        <div>
          <dt>{text.played}</dt>
          <dd>{formatEuros(row.playedCents, locale)}</dd>
        </div>
        <div>
          <dt>{text.won}</dt>
          <dd>{formatEuros(row.grossCents, locale)}</dd>
        </div>
        <div>
          <dt>{text.net}</dt>
          <dd>{formatEuros(row.netCents, locale)}</dd>
        </div>
        <div>
          <dt>{text.balance}</dt>
          <dd>{formatSignedEuros(row.balanceCents, locale)}</dd>
        </div>
      </dl>
      <p className={styles.detailPrizes}>{row.categories.length > 0 ? `${text.prizes}: ${names}` : text.noPrize}</p>
    </div>
  );
}
