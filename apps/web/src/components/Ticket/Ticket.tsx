import type { ReactNode } from 'react';
import styles from './Ticket.module.css';

export interface TicketLabels {
  draw: string;
  date: string;
  numberLabel: string;
  priceLabel: string;
  wagerLabel: string;
}

interface TicketProps {
  /** Up to five digits; the boxes not yet filled stay empty (the form's live preview). */
  digits: string;
  price: string;
  wager: string;
  labels: TicketLabels;
  /** The one action a ticket offers, at its foot. */
  action?: ReactNode;
}

const BOXES = 5;

/** A décimo, drawn: the band of the draw, the number in five boxes, its price and what was played. */
export function Ticket({ digits, price, wager, labels, action }: TicketProps) {
  const boxes = Array.from({ length: BOXES }, (_, index) => digits[index] ?? '');

  return (
    <article className={styles.ticket}>
      <header className={styles.band}>
        <span>{labels.draw}</span>
        <span className={styles.date}>{labels.date}</span>
      </header>
      <div className={styles.body}>
        <p className={styles.numberLabel}>{labels.numberLabel}</p>
        <p className={styles.number} aria-label={digits.length === BOXES ? digits : undefined}>
          {boxes.map((digit, index) => (
            // The position is the identity of a box: five, always in the same order.
            <span key={index} className={styles.digit} data-empty={digit === '' || undefined} aria-hidden="true">
              {digit}
            </span>
          ))}
        </p>
        <dl className={styles.facts}>
          <div>
            <dt>{labels.priceLabel}</dt>
            <dd>{price}</dd>
          </div>
          <div>
            <dt>{labels.wagerLabel}</dt>
            <dd>{wager}</dd>
          </div>
        </dl>
      </div>
      {action ? <footer className={styles.foot}>{action}</footer> : null}
    </article>
  );
}
