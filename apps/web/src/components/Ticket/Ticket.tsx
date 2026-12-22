import type { TicketState } from '@christmas-lottery/lottery-engine';
import type { ReactNode } from 'react';
import styles from './Ticket.module.css';
import { TicketFacts } from './TicketFacts';

export interface TicketLabels {
  draw: string;
  date: string;
  numberLabel: string;
  priceLabel: string;
  wagerLabel: string;
  donationLabel: string;
  copiesLabel: string;
  totalLabel: string;
}

interface TicketProps {
  /** Up to five digits; the boxes not yet filled stay empty (the form's live preview). */
  digits: string;
  price: string;
  wager: string;
  /** The donation the slip carries besides what it plays; left out when there is none. */
  donation?: string | undefined;
  /**
   * Held more than once (the same slip, several times): how many, and what they cost in all. The
   * amounts above stay per slip, as each slip prints them; left out for a single slip.
   */
  copies?: { times: string; total: string } | undefined;
  labels: TicketLabels;
  /** What the draw says of it, once there is a draw to check against: drives the won highlight. */
  state?: TicketState | undefined;
  /** What it has won, under the number (TicketOutcome). */
  outcome?: ReactNode | undefined;
  /** What a ticket offers to do, at its foot, side by side. */
  action?: ReactNode;
  /** The live preview while its number is being typed: the next box to fill shows a caret. */
  caret?: boolean;
  /** It has already made its entrance: its digits do not land again when the card is moved. */
  settled?: boolean;
  /** It has just won, before this person's eyes: a short burst, once (lib/celebration). */
  celebrate?: boolean;
  /** The burst is over: it can be taken away, so a later move of the card does not replay it. */
  onCelebrated?: () => void;
}

const BOXES = 5;
// The burst's sparks; how each one flies is in the stylesheet, by its place.
const SPARKS = Array.from({ length: 12 }, (_, index) => index);

/** A décimo, drawn: the band of the draw, the number in five boxes, its price, what was played and any donation. */
export function Ticket({
  digits,
  price,
  wager,
  donation,
  copies,
  labels,
  state,
  outcome,
  action,
  caret = false,
  settled = false,
  celebrate = false,
  onCelebrated
}: TicketProps) {
  const boxes = Array.from({ length: BOXES }, (_, index) => digits[index] ?? '');

  return (
    <article className={styles.ticket} data-state={state} data-settled={settled || undefined} data-celebrate={celebrate || undefined}>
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
            <span
              key={index}
              className={styles.digit}
              data-empty={digit === '' || undefined}
              data-next={(caret && index === digits.length) || undefined}
              aria-hidden="true"
            >
              {digit}
            </span>
          ))}
        </p>
        <TicketFacts labels={labels} price={price} wager={wager} donation={donation} copies={copies} />
        {outcome}
      </div>
      {action ? <footer className={styles.foot}>{action}</footer> : null}
      {celebrate ? (
        <span
          className={styles.burst}
          aria-hidden="true"
          data-burst
          onAnimationEnd={event => {
            // Its sparks end first and bubble up here; the burst itself ends last.
            if (event.target === event.currentTarget) onCelebrated?.();
          }}
        >
          {SPARKS.map(spark => (
            <span key={spark} className={styles.spark} />
          ))}
        </span>
      ) : null}
    </article>
  );
}
