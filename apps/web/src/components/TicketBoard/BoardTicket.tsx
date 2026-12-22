'use client';

import type { DrawStatus, Ticket as StoredTicket, TicketResult } from '@christmas-lottery/lottery-engine';
import { DECIMO_PRICE_CENTS, spentCents } from '@christmas-lottery/lottery-engine';
import { useEffect, useRef, useState } from 'react';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { fill, formatEuros } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { repeatTicket } from '@/lib/repeat-ticket';
import type { TicketChanges } from '@/lib/ticket-input';
import { Ticket } from '../Ticket/Ticket';
import { BoardOutcome } from './BoardOutcome';
import { TicketActions } from './TicketActions';
import { TicketEdit } from './TicketEdit';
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
  text: Pick<Dictionary, 'board' | 'form' | 'ticket' | 'prize'>;
  /** Changes this ticket's amounts and slips, by its id (useTickets().update). */
  onUpdate: (id: string, changes: TicketChanges) => void;
  onRemove: () => void;
}

/**
 * One stored ticket on the board: the décimo — per slip, and how many slips when more than one —
 * what it has won, and its actions (TicketActions), or its edit in their place while it is open.
 */
export function BoardTicket({ ticket, result, status, feedRead, settled, byHand, locale, text, onUpdate, onRemove }: BoardTicketProps) {
  const { celebrating, done } = useCelebration(result?.state, feedRead);
  const [editing, setEditing] = useState(false);
  // An edit just saved: said in the card's own live region, where the focus comes back to.
  const [saved, setSaved] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  // Closing the edit gives the keyboard back to the button that opened it, once it is drawn again.
  const refocus = useRef(false);
  useEffect(() => {
    if (editing || !refocus.current) return;
    refocus.current = false;
    editButton.current?.focus();
  }, [editing]);
  const close = (): void => {
    refocus.current = true;
    setEditing(false);
  };
  const euros = (cents: number): string => formatEuros(cents, locale);

  return (
    <Ticket
      digits={ticket.number}
      price={euros(DECIMO_PRICE_CENTS)}
      wager={euros(ticket.wagerCents)}
      donation={ticket.donationCents > 0 ? euros(ticket.donationCents) : undefined}
      copies={
        ticket.copies > 1 ? { times: fill(text.ticket.copiesValue, { count: ticket.copies }), total: euros(spentCents(ticket)) } : undefined
      }
      labels={text.ticket}
      state={result?.state}
      settled={settled}
      celebrate={celebrating}
      onCelebrated={done}
      outcome={
        <BoardOutcome
          result={result}
          status={status}
          byHand={byHand}
          saved={saved ? fill(text.board.saved, { number: ticket.number }) : undefined}
          locale={locale}
          text={text}
        />
      }
      action={
        editing ? (
          <TicketEdit
            ticket={ticket}
            locale={locale}
            text={text}
            onSave={changes => {
              onUpdate(ticket.id, changes);
              setSaved(true);
              close();
            }}
            onCancel={close}
          />
        ) : (
          <TicketActions
            number={ticket.number}
            text={text.board}
            editRef={editButton}
            onEdit={() => {
              setSaved(false);
              setEditing(true);
            }}
            onAgain={() => {
              repeatTicket.request(ticket.number);
            }}
            onRemove={onRemove}
          />
        )
      }
    />
  );
}
