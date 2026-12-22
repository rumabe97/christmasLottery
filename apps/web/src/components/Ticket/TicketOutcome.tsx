import type { DrawStatus, TicketResult } from '@christmas-lottery/lottery-engine';
import { roundCents } from '@christmas-lottery/lottery-engine';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { formatEuros } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { CountUp } from '../CountUp/CountUp';
import styles from './Ticket.module.css';

interface TicketOutcomeProps {
  result: TicketResult;
  status: DrawStatus;
  locale: Locale;
  text: Dictionary['ticket'];
  prizes: Dictionary['prize'];
}

/** The word a ticket without an amount shows: nothing, not yet, or being checked. */
function verdictOf(result: TicketResult, status: DrawStatus, text: Dictionary['ticket']): string {
  if (result.state === 'unknown') return text.unknown;
  if (result.state === 'nothing') return text.nothing;
  return status === 'not_started' ? text.waiting : text.pending;
}

/**
 * What a ticket has won: each prize line per décimo, then the holder's share, gross and net of
 * the withholding, which count up as they arrive. Every amount is the engine's (checkTicket),
 * rounded once here to be shown.
 */
export function TicketOutcome({ result, status, locale, text, prizes }: TicketOutcomeProps) {
  if (result.state !== 'won') {
    return (
      <p className={styles.verdict} data-state={result.state}>
        {verdictOf(result, status, text)}
      </p>
    );
  }

  return (
    <div className={styles.outcome}>
      <p className={styles.outcomeLabel}>{text.prizesLabel}</p>
      <dl className={styles.lines}>
        {result.lines.map(line => (
          <div key={line.category}>
            <dt>{prizes[line.category]}</dt>
            <dd>{formatEuros(line.perDecimoCents, locale)}</dd>
          </div>
        ))}
      </dl>
      <dl className={styles.share}>
        <div>
          <dt>{text.share}</dt>
          <dd>
            <CountUp cents={roundCents(result.grossCents)} locale={locale} />
          </dd>
        </div>
        <div>
          <dt>{text.net}</dt>
          <dd>
            <CountUp cents={roundCents(result.netCents)} locale={locale} />
          </dd>
        </div>
      </dl>
    </div>
  );
}
