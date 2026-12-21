import type { TicketState } from '@christmas-lottery/lottery-engine';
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
  /** What the draw says of it, once there is a draw to check against: drives the won highlight. */
  state?: TicketState | undefined;
  /** What it has won, under the number (TicketOutcome). */
  outcome?: ReactNode | undefined;
  /** The one action a ticket offers, at its foot. */
  action?: ReactNode;
}

const BOXES = 5;

/** A décimo, drawn: the band of the draw, the number in five boxes, its price and what was played. */
export function Ticket({ digits, price, wager, labels, state, outcome, action }: TicketProps) {
  const boxes = Array.from({ length: BOXES }, (_, index) => digits[index] ?? '');

  return (
    <article className={styles.ticket} data-state={state}>
      <header className={styles.band}>
        <span>{labels.draw}</span>
        <span className={styles.date}>{labels.date}</span>
      </header>
      <div className={styles.body}>
        <p className={styles.numberLabel}>{labels.numberLabel}</p>
        <p className={styles.number}>
          {/* The boxes are drawn for the eye; a screen reader reads the number once, whole. */}
          {digits.length === BOXES ? <span className={styles.spoken}>{digits}</span> : null}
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
        {outcome}
      </div>
      {action ? <footer className={styles.foot}>{action}</footer> : null}
    </article>
  );
}
