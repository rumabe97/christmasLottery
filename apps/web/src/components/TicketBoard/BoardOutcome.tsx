import type { DrawStatus, TicketResult } from '@christmas-lottery/lottery-engine';
import type { Dictionary } from '@/i18n/dictionaries/es';
import type { Locale } from '@/i18n/locales';
import { TicketOutcome } from '../Ticket/TicketOutcome';
import styles from './TicketBoard.module.css';

interface BoardOutcomeProps {
  result: TicketResult | undefined;
  status: DrawStatus | undefined;
  /** Said under the prizes when the draw they come from was partly typed by hand. */
  byHand: string | undefined;
  locale: Locale;
  text: Pick<Dictionary, 'ticket' | 'prize'>;
}

/** What a board ticket says under its number once there is a draw: what it has won, and how it was known. */
export function BoardOutcome({ result, status, byHand, locale, text }: BoardOutcomeProps) {
  return (
    <>
      {result && status ? (
        <>
          <TicketOutcome result={result} status={status} locale={locale} text={text.ticket} prizes={text.prize} />
          {byHand ? <p className={styles.byHand}>{byHand}</p> : null}
        </>
      ) : null}
    </>
  );
}
