import type { Ticket } from '@christmas-lottery/lottery-engine';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { fill } from '@/i18n/format';
import { RemovedNotice } from './RemovedNotice';
import styles from './TicketBoard.module.css';

/** The board's last word on a change to its tickets: a removal it can undo, or a saved edit. */
export type Notice = { kind: 'removed'; ticket: Ticket; index: number } | { kind: 'saved'; number: string; serial: number } | undefined;

interface BoardNoticeProps {
  notice: Notice;
  text: Pick<Dictionary['board'], 'removed' | 'undo' | 'saved'>;
  onUndo: (ticket: Ticket, index: number) => void;
}

/**
 * The board's status region, always there so a screen reader hears it fill. A saved edit is
 * keyed by its serial: saving the same ticket twice is said twice.
 */
export function BoardNotice({ notice, text, onUndo }: BoardNoticeProps) {
  return (
    <div role="status">
      {notice?.kind === 'removed' ? (
        <RemovedNotice
          message={fill(text.removed, { number: notice.ticket.number })}
          undoLabel={text.undo}
          onUndo={() => {
            onUndo(notice.ticket, notice.index);
          }}
        />
      ) : null}
      {notice?.kind === 'saved' ? (
        <p key={notice.serial} className={styles.notice}>
          {fill(text.saved, { number: notice.number })}
        </p>
      ) : null}
    </div>
  );
}
