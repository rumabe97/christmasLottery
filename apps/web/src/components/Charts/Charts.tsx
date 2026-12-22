import type { Balance, DrawStatus, Ticket, TicketResult } from '@christmas-lottery/lottery-engine';
import { useId } from 'react';
import type { Dictionary } from '@/i18n/dictionaries/es';
import type { Locale } from '@/i18n/locales';
import type { HistoryPoint } from '@/lib/draw-history';
import { BalanceRing } from './BalanceRing';
import styles from './Charts.module.css';
import { HistoryLine } from './HistoryLine';
import { PrizeTypes } from './PrizeTypes';
import { TicketBars } from './TicketBars';
import { Zone } from '../Zone/Zone';

interface ChartsProps {
  tickets: readonly Ticket[];
  /** `results[i]` is `tickets[i]`'s, as the engine checked it. */
  results: readonly TicketResult[];
  balance: Balance;
  history: readonly HistoryPoint[];
  status: DrawStatus;
  /** False while no draw has been read (the feed is down, or not answered yet): nothing is claimed about it. */
  read: boolean;
  locale: Locale;
  text: Pick<Dictionary, 'charts' | 'prize'>;
}

/**
 * The four charts of spec 002 (US3), after the balance band. Before the draw nothing is known,
 * so the section says what will appear and when, and draws no empty axes; while no draw has been
 * read it says only that the charts come once it is.
 */
export function Charts({ tickets, results, balance, history, status, read, locale, text }: ChartsProps) {
  const headingId = useId();

  return (
    <section className={styles.charts} aria-labelledby={headingId} data-charts={balance.known ? 'known' : read ? 'not-yet' : 'unread'}>
      <Zone id="charts" summary={<h2 id={headingId}>{text.charts.heading}</h2>}>
        {balance.known ? (
          <div className={styles.grid}>
            <BalanceRing balance={balance} locale={locale} text={text.charts} />
            <TicketBars tickets={tickets} results={results} locale={locale} text={text.charts} prizes={text.prize} />
            <PrizeTypes tickets={tickets} results={results} locale={locale} text={text.charts} />
            <HistoryLine points={history} status={status} locale={locale} text={text.charts} />
          </div>
        ) : (
          <p className={styles.notYet}>{read ? text.charts.notYet : text.charts.unread}</p>
        )}
      </Zone>
    </section>
  );
}
