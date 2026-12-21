'use client';

import type { NewTicket, Ticket as StoredTicket } from '@christmas-lottery/lottery-engine';
import { DECIMO_PRICE_CENTS } from '@christmas-lottery/lottery-engine';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { fill, formatEuros } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { useTickets } from '@/lib/use-tickets';
import { useState } from 'react';
import { Ticket } from '../Ticket/Ticket';
import { TicketForm } from '../TicketForm/TicketForm';
import { RemovedNotice } from './RemovedNotice';
import styles from './TicketBoard.module.css';

interface TicketBoardProps {
  locale: Locale;
  text: Pick<Dictionary, 'board' | 'form' | 'ticket'>;
}

/** The person's tickets, kept on this device, and the form that adds one. */
export function TicketBoard({ locale, text }: TicketBoardProps) {
  const { tickets, add, remove, restore } = useTickets();
  const [removed, setRemoved] = useState<{ ticket: StoredTicket; index: number } | undefined>();
  const price = formatEuros(DECIMO_PRICE_CENTS, locale);
  const total = tickets.reduce((sum, ticket) => sum + ticket.wagerCents, 0);

  return (
    <div className={styles.board}>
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
            <p className={styles.count}>{fill(text.board.count, { count: tickets.length, total: formatEuros(total, locale) })}</p>
          ) : null}
        </div>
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
            {tickets.map(ticket => (
              <li key={ticket.id}>
                <Ticket
                  digits={ticket.number}
                  price={price}
                  wager={formatEuros(ticket.wagerCents, locale)}
                  labels={text.ticket}
                  action={
                    <button
                      type="button"
                      className={styles.remove}
                      onClick={() => {
                        setRemoved({ ticket, index: tickets.indexOf(ticket) });
                        remove(ticket.id);
                      }}
                    >
                      {fill(text.board.remove, { number: ticket.number })}
                    </button>
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
