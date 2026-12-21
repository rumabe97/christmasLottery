'use client';

import type { DrawSnapshot, NewTicket, Ticket as StoredTicket } from '@christmas-lottery/lottery-engine';
import { checkTicket, roundCents, totals } from '@christmas-lottery/lottery-engine';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { fill, formatEuros, plural } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import type { CheckedTicket } from '@/lib/announcements';
import { useDraw } from '@/lib/use-draw';
import { useTickets } from '@/lib/use-tickets';
import { useState } from 'react';
import { BoardStatus } from './BoardStatus';
import { TicketForm } from '../TicketForm/TicketForm';
import { BoardTicket } from './BoardTicket';
import { BoardTotals } from './BoardTotals';
import { RemovedNotice } from './RemovedNotice';
import styles from './TicketBoard.module.css';
import { useAnnouncement } from './use-announcement';

interface TicketBoardProps {
  locale: Locale;
  text: Pick<Dictionary, 'board' | 'form' | 'ticket' | 'draw' | 'manual' | 'prize' | 'totals'>;
}

/** Every ticket checked against the draw by the engine; nothing until there is a draw. */
function checkAll(tickets: readonly StoredTicket[], snapshot: DrawSnapshot | undefined): CheckedTicket[] | undefined {
  return snapshot ? tickets.map(ticket => ({ id: ticket.id, number: ticket.number, result: checkTicket(ticket, snapshot) })) : undefined;
}

/** The draw's status, the person's tickets — kept on this device — with what each has won, and the form that adds one. */
export function TicketBoard({ locale, text }: TicketBoardProps) {
  const { tickets, add, remove, restore } = useTickets();
  const draw = useDraw();
  const [removed, setRemoved] = useState<{ ticket: StoredTicket; index: number } | undefined>();
  const checked = checkAll(tickets, draw.snapshot);
  const announcement = useAnnouncement(draw.snapshot, tickets, checked, won =>
    won
      .map(ticket => fill(text.draw.won, { number: ticket.number, amount: formatEuros(roundCents(ticket.result.grossCents), locale) }))
      .join('. ')
  );
  const played = tickets.reduce((sum, ticket) => sum + ticket.wagerCents, 0);
  const status = draw.snapshot?.status;
  const showTotals = checked !== undefined && checked.length > 0 && status !== undefined && status !== 'not_started';

  return (
    <div className={styles.board}>
      <BoardStatus locale={locale} text={text} draw={draw} announcement={announcement} />
      <TicketForm
        locale={locale}
        text={text.form}
        ticketLabels={text.ticket}
        onAdd={(ticket: NewTicket) => {
          add(ticket);
        }}
      />
      <section className={styles.list} aria-labelledby="board-heading">
        <div className={styles.heading}>
          <h2 id="board-heading">{text.board.heading}</h2>
          {tickets.length > 0 ? (
            <p className={styles.count}>{plural(text.board.count, tickets.length, locale, { total: formatEuros(played, locale) })}</p>
          ) : null}
        </div>
        {showTotals ? (
          <BoardTotals
            totals={totals(
              checked.map(ticket => ticket.result),
              status
            )}
            locale={locale}
            text={text.totals}
          />
        ) : null}
        <div role="status">
          {removed ? (
            <RemovedNotice
              message={fill(text.board.removed, { number: removed.ticket.number })}
              undoLabel={text.board.undo}
              onUndo={() => {
                restore(removed.ticket, removed.index);
                setRemoved(undefined);
              }}
            />
          ) : null}
        </div>
        {tickets.length === 0 ? (
          <p className={styles.empty}>{text.board.empty}</p>
        ) : (
          <ul className={styles.grid}>
            {tickets.map((ticket, index) => (
              <li key={ticket.id}>
                <BoardTicket
                  ticket={ticket}
                  result={checked?.[index]?.result}
                  status={status}
                  byHand={draw.snapshot?.source === 'manual' ? text.manual.enteredByHand : undefined}
                  locale={locale}
                  text={text}
                  onRemove={() => {
                    setRemoved({ ticket, index });
                    remove(ticket.id);
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
