import type { DrawSnapshot } from '@christmas-lottery/lottery-engine';
import { MAX_PEDREA, PRIZE_PER_DECIMO_CENTS } from '@christmas-lottery/lottery-engine';
import { useId } from 'react';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { fill, formatEuros } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { slotLabel } from '@/lib/slot-label';
import { topPrizeRows } from '@/lib/top-prizes';
import { Zone } from '../Zone/Zone';
import styles from './TopPrizes.module.css';

interface TopPrizesProps {
  /**
   * The draw as the page reads it — the feed's, with any prizes typed by hand. Undefined before
   * the first answer, in the HTML without script, and while the feed is down with no earlier
   * answer: then nothing is claimed about the draw, not even that its prizes are pending.
   */
  snapshot: DrawSnapshot | undefined;
  /** The numbers this device holds, to mark a top prize that is one of them. */
  held: ReadonlySet<string>;
  locale: Locale;
  text: Pick<Dictionary, 'prizes' | 'manual'>;
}

/**
 * Whether the top prizes have come out yet: one row per slot of the draw, what it pays per décimo
 * and its number, or pending; then how much of the pedrea is out. It follows every poll, and shows
 * the prizes typed by hand as the rest of the page does. With no draw read it says so, and its
 * numbers are a dash.
 */
export function TopPrizes({ snapshot, held, locale, text }: TopPrizesProps) {
  const headingId = useId();
  const numbers = new Intl.NumberFormat(locale);
  const read = snapshot !== undefined;

  return (
    <section className={styles.prizes} aria-labelledby={headingId} data-top-prizes>
      <Zone id="prizes" summary={<h2 id={headingId}>{text.prizes.heading}</h2>}>
        {snapshot?.source === 'manual' ? <p className={styles.byHand}>{text.manual.enteredByHand}</p> : null}
        {read ? null : <p className={styles.unread}>{text.prizes.unread}</p>}
        {/* Roles stated: a narrow zone lays the rows out as blocks, which can drop the implicit table
            roles in some browsers (as the charts' tables do). */}
        <table className={styles.table} role="table">
          <caption className={styles.caption}>{text.prizes.caption}</caption>
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">
                {text.prizes.prize}
              </th>
              <th scope="col" role="columnheader">
                {text.prizes.amount}
              </th>
              <th scope="col" role="columnheader">
                {text.prizes.number}
              </th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {topPrizeRows(snapshot?.slots, held).map(row => (
              <tr key={row.id} role="row" data-slot={row.id} data-mine={row.mine || undefined}>
                <th scope="row" role="rowheader">
                  {slotLabel(row.id, text.manual.labels)}
                </th>
                <td role="cell" data-label={text.prizes.amount}>
                  {formatEuros(row.cents, locale)}
                </td>
                <td role="cell" data-label={text.prizes.number}>
                  {!read ? (
                    <span className={styles.pending}>
                      <span aria-hidden="true">—</span>
                      <span className="visually-hidden">{text.prizes.unknown}</span>
                    </span>
                  ) : row.number === null ? (
                    <span className={styles.pending}>{text.prizes.pending}</span>
                  ) : (
                    <span className={styles.drawn}>
                      <span className={styles.number}>{row.number}</span>
                      {row.mine ? <span className={styles.mine}>{text.prizes.mine}</span> : null}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {snapshot === undefined ? null : (
          <p className={styles.pedrea}>
            {fill(text.prizes.pedrea, {
              amount: formatEuros(PRIZE_PER_DECIMO_CENTS.pedrea, locale),
              count: numbers.format(snapshot.pedrea.length),
              total: numbers.format(MAX_PEDREA)
            })}
          </p>
        )}
      </Zone>
    </section>
  );
}
