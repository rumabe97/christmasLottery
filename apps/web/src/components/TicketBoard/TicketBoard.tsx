'use client';

import type { Dictionary } from '@/i18n/dictionaries/es';
import { formatEuros, plural } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { boardOrder, ordersByWinnings } from '@/lib/board-order';
import { useDraw } from '@/lib/use-draw';
import { useTickets } from '@/lib/use-tickets';
import { useState } from 'react';
import { BoardSection } from './BoardSection';
import { BoardStatus } from './BoardStatus';
import { Balance } from '../Balance/Balance';
import { Charts } from '../Charts/Charts';
import { TicketForm } from '../TicketForm/TicketForm';
import { TopPrizes } from '../TopPrizes/TopPrizes';
import { BoardTicket } from './BoardTicket';
import type { Notice } from './BoardNotice';
import { BoardNotice } from './BoardNotice';
import styles from './TicketBoard.module.css';
import { useBoardFigures } from './use-board-figures';
import { useBoardAnnouncement } from './use-board-announcement';
import { useSteadyList } from './use-steady-list';

interface TicketBoardProps {
  locale: Locale;
  text: Pick<Dictionary, 'board' | 'form' | 'ticket' | 'draw' | 'manual' | 'prize' | 'prizes' | 'balance' | 'charts'>;
}

/**
 * The draw's status and the person's tickets — kept on this device — with what each has won: in the
 * order they were added until the draw starts, then the most won first. The form that adds one
 * leads the page on a first visit and closes the board on a device that already holds tickets
 * (TicketForm); either way it shares the tickets with this through the device's storage.
 */
export function TicketBoard({ locale, text }: TicketBoardProps) {
  const { tickets, update, remove, restore } = useTickets();
  const draw = useDraw();
  const [notice, setNotice] = useState<Notice>();
  const { checked, results, status: drawStatus, balance: figures, history } = useBoardFigures(tickets, draw.snapshot);
  const { announcement, onSaved } = useBoardAnnouncement(locale, text.draw.won, { snapshot: draw.snapshot, tickets, checked });
  const status = draw.snapshot?.status;
  const checkedResults = checked?.map(ticket => ticket.result);
  const { shown, list, settled, onEntered } = useSteadyList(boardOrder(tickets, checkedResults, status));
  const ordered = tickets.length > 1 && ordersByWinnings(checkedResults, status);

  return (
    <div className={styles.board}>
      <BoardStatus locale={locale} text={text} draw={draw} announcement={announcement} onSaved={onSaved} />
      {tickets.length > 0 ? (
        <>
          <Balance balance={figures} locale={locale} text={text.balance} />
          <Charts
            tickets={tickets}
            results={results}
            balance={figures}
            history={history}
            status={drawStatus}
            read={draw.snapshot !== undefined}
            locale={locale}
            text={{ charts: text.charts, prize: text.prize }}
          />
        </>
      ) : null}
      <BoardSection
        heading={text.board.heading}
        count={
          tickets.length > 0
            ? plural(text.board.count, tickets.length, locale, { total: formatEuros(figures.spentCents, locale) })
            : undefined
        }
      >
        {ordered ? <p className={styles.order}>{text.board.ordered}</p> : null}
        <BoardNotice
          notice={notice}
          text={text.board}
          onUndo={(ticket, index) => {
            restore(ticket, index);
            setNotice(undefined);
          }}
        />
        {tickets.length === 0 ? (
          <p className={styles.empty}>{text.board.empty}</p>
        ) : (
          <ul className={styles.grid} {...list}>
            {shown.map(({ ticket, index, result }) => (
              <li key={ticket.id} data-entered={settled(ticket.id) || undefined} onAnimationEnd={onEntered(ticket.id)}>
                <BoardTicket
                  ticket={ticket}
                  result={result}
                  status={status}
                  feedRead={draw.feedRead}
                  settled={settled(ticket.id)}
                  byHand={draw.snapshot?.source === 'manual' ? text.manual.enteredByHand : undefined}
                  locale={locale}
                  text={text}
                  onUpdate={(id, changes) => {
                    if (!update(id, changes)) return;
                    setNotice({ kind: 'saved', number: ticket.number, serial: (notice?.kind === 'saved' ? notice.serial : 0) + 1 });
                  }}
                  onRemove={() => {
                    setNotice({ kind: 'removed', ticket, index });
                    remove(ticket.id);
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </BoardSection>
      <TopPrizes snapshot={draw.snapshot} held={new Set(tickets.map(ticket => ticket.number))} locale={locale} text={text} />
      <TicketForm where="board" locale={locale} text={text.form} ticketLabels={text.ticket} />
    </div>
  );
}
