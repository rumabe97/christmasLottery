import type { Balance as BalanceFigures } from '@christmas-lottery/lottery-engine';
import { roundCents } from '@christmas-lottery/lottery-engine';
import { useId } from 'react';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { fill, formatEuros, formatPercent, plural } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { CountUp } from '../CountUp/CountUp';
import { BalanceResult } from './BalanceResult';
import styles from './Balance.module.css';

interface BalanceProps {
  balance: BalanceFigures;
  locale: Locale;
  text: Dictionary['balance'];
}

/**
 * The overall answer: what was spent — played, plus any donation — against what was won, before and after tax, as the engine
 * summed it, its amounts counting up as prizes arrive. Before the draw it shows what was played and
 * no loss; during it, that it may grow.
 */
export function Balance({ balance, locale, text }: BalanceProps) {
  const headingId = useId();
  const tag = balance.known ? (balance.partial ? text.provisional : undefined) : text.notKnownTag;
  // A donation counts in what was spent but wins nothing: it is said apart, with the sum, only
  // when there is one, so a person without one reads what they always did.
  const played = (
    <>
      <div>
        <dt>{text.played}</dt>
        <dd>{formatEuros(balance.playedCents, locale)}</dd>
      </div>
      {balance.donatedCents > 0 ? (
        <>
          <div>
            <dt>{text.donated}</dt>
            <dd>{formatEuros(balance.donatedCents, locale)}</dd>
          </div>
          <div>
            <dt>{text.spent}</dt>
            <dd>{formatEuros(balance.spentCents, locale)}</dd>
          </div>
        </>
      ) : null}
    </>
  );

  return (
    <section className={styles.balance} aria-labelledby={headingId}>
      <div className={styles.head}>
        <h2 id={headingId}>{text.heading}</h2>
        {tag === undefined ? null : <p className={styles.tag}>{tag}</p>}
      </div>
      {balance.known ? (
        <>
          <dl className={styles.results}>
            <BalanceResult label={text.grossBalance} cents={roundCents(balance.grossBalanceCents)} locale={locale} text={text} />
            <BalanceResult label={text.netBalance} cents={roundCents(balance.netBalanceCents)} locale={locale} text={text} />
          </dl>
          <dl className={styles.figures}>
            {played}
            <div>
              <dt>{text.gross}</dt>
              <dd>
                <CountUp cents={roundCents(balance.grossCents)} locale={locale} />
              </dd>
            </div>
            <div>
              <dt>{text.net}</dt>
              <dd>
                <CountUp cents={roundCents(balance.netCents)} locale={locale} />
              </dd>
            </div>
            <div>
              <dt>{text.recovered}</dt>
              <dd>{fill(text.recoveredValue, { percent: formatPercent(balance.recovered, locale) })}</dd>
            </div>
          </dl>
          <p className={styles.note}>
            {plural(text.won, balance.won, locale)}
            {balance.partial ? ` · ${text.mayGrow}` : null}
          </p>
        </>
      ) : (
        <>
          <dl className={styles.figures}>{played}</dl>
          <p className={styles.note}>{text.notKnown}</p>
        </>
      )}
    </section>
  );
}
