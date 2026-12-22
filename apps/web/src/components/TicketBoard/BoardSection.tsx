import type { ReactNode } from 'react';
import { Zone } from '../Zone/Zone';
import styles from './TicketBoard.module.css';

interface BoardSectionProps {
  heading: string;
  /** How many tickets and what they cost in all; left out while there are none. */
  count: string | undefined;
  children: ReactNode;
}

/**
 * The board's section, in a zone that folds: its title, with what it holds under it, is the
 * zone's summary, so both are read as its name; the tickets are its content.
 */
export function BoardSection({ heading, count, children }: BoardSectionProps) {
  return (
    <section className={styles.list} aria-labelledby="board-heading">
      <Zone
        id="board"
        summary={
          <>
            <h2 id="board-heading" className={styles.title}>
              {heading}
            </h2>
            {count === undefined ? null : <span className={styles.count}>{count}</span>}
          </>
        }
      >
        {children}
      </Zone>
    </section>
  );
}
