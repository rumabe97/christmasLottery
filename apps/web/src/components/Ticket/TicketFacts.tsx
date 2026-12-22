import type { TicketLabels } from './Ticket';
import styles from './Ticket.module.css';

interface TicketFactsProps {
  labels: TicketLabels;
  price: string;
  wager: string;
  donation: string | undefined;
  copies: { times: string; total: string } | undefined;
}

/**
 * What a slip prints under its number: the décimo's price, what it plays and any donation — per
 * slip — then, when the same slip is held several times, how many and what they cost in all.
 */
export function TicketFacts({ labels, price, wager, donation, copies }: TicketFactsProps) {
  const facts = [
    { key: 'price', label: labels.priceLabel, value: price },
    { key: 'wager', label: labels.wagerLabel, value: wager },
    ...(donation === undefined ? [] : [{ key: 'donation', label: labels.donationLabel, value: donation }]),
    ...(copies === undefined
      ? []
      : [
          { key: 'copies', label: labels.copiesLabel, value: copies.times },
          { key: 'total', label: labels.totalLabel, value: copies.total }
        ])
  ];

  return (
    <dl className={styles.facts}>
      {facts.map(fact => (
        <div key={fact.key}>
          <dt>{fact.label}</dt>
          <dd>{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
