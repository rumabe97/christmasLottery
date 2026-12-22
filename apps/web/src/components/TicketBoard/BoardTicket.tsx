'use client';

import type { DrawStatus, Ticket as StoredTicket, TicketResult } from '@christmas-lottery/lottery-engine';
import { DECIMO_PRICE_CENTS } from '@christmas-lottery/lottery-engine';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { fill, formatEuros } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { Ticket } from '../Ticket/Ticket';
import { TicketOutcome } from '../Ticket/TicketOutcome';
import styles from './TicketBoard.module.css';
import { useCelebration } from './use-celebration';

interface BoardTicketProps {
  ticket: StoredTicket;
  /** What the engine found for it; undefined until there is a draw. */
  result: TicketResult | undefined;
  status: DrawStatus | undefined;
  /** The feed has answered at least once: only then can a win be one this page watched happen. */
  feedRead: boolean;
  /** It has made its entrance: moving it in the board's order replays nothing. */
  settled: boolean;
  /** Said under the prizes when the draw they come from was partly typed by hand. */
  byHand: string | undefined;
  locale: Locale;
  text: Pick<Dictionary, 'board' | 'ticket' | 'prize'>;
  onRemove: () => void;
}

/** One stored ticket on the board: the décimo, what it has won, and its one action. */
export function BoardTicket({ ticket, result, status, feedRead, settled, byHand, locale, text, onRemove }: BoardTicketProps) {
  const { celebrating, done } = useCelebration(result?.state, feedRead);

  return (
    <Ticket
      digits={ticket.number}
      price={formatEuros(DECIMO_PRICE_CENTS, locale)}
      wager={formatEuros(ticket.wagerCents, locale)}
      labels={text.ticket}
      state={result?.state}
      settled={settled}
      celebrate={celebrating}
      onCelebrated={done}
      outcome={
        result && status ? (
          <>
            <TicketOutcome result={result} status={status} locale={locale} text={text.ticket} prizes={text.prize} />
            {byHand ? <p className={styles.byHand}>{byHand}</p> : null}
          </>
        ) : null
      }
      action={
        <button type="button" className={styles.remove} onClick={onRemove}>
          {fill(text.board.remove, { number: ticket.number })}
        </button>
      }
    />
  );
}
