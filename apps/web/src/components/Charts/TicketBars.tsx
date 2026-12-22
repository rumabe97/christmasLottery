import type { Ticket, TicketResult } from '@christmas-lottery/lottery-engine';
import { useId, useState } from 'react';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { formatEuros } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { fraction, ticketRows } from '@/lib/chart-data';
import { Bars } from './Bars';
import { ChartFigure } from './ChartFigure';
import { ChartLegend } from './ChartLegend';
import styles from './Charts.module.css';
import { TicketDetail } from './TicketDetail';

interface TicketBarsProps {
  tickets: readonly Ticket[];
  results: readonly TicketResult[];
  locale: Locale;
  text: Dictionary['charts'];
  prizes: Dictionary['prize'];
}

/**
 * Each ticket's cost against what it won, best to worst (FR-008). Every row is a button that
 * opens that ticket's detail under it, by tap, click or keyboard; one is open at a time.
 */
export function TicketBars({ tickets, results, locale, text, prizes }: TicketBarsProps) {
  const baseId = useId();
  const [picked, setPicked] = useState<string | undefined>();
  const rows = ticketRows(tickets, results);
  const max = Math.max(0, ...rows.flatMap(row => [row.playedCents, row.grossCents]));
  const euros = (cents: number): string => formatEuros(cents, locale);

  return (
    <ChartFigure
      chart="tickets"
      title={text.tickets.title}
      showTable={text.showTable}
      table={{
        columns: [text.tickets.number, text.tickets.played, text.tickets.won],
        rows: rows.map(row => ({ key: row.id, cells: [row.number, euros(row.playedCents), euros(row.grossCents)] }))
      }}
    >
      <p className={styles.hint}>{text.tickets.hint}</p>
      <ul className={styles.rows}>
        {rows.map(row => {
          const open = picked === row.id;
          const detailId = `${baseId}-${row.id}`;
          return (
            <li key={row.id}>
              <button
                type="button"
                className={styles.pick}
                aria-expanded={open}
                aria-controls={open ? detailId : undefined}
                data-ticket={row.number}
                onClick={() => {
                  setPicked(open ? undefined : row.id);
                }}
              >
                <span className={styles.rowHead}>
                  <span className={styles.rowNumber}>{row.number}</span>
                  <span className={styles.rowFigures}>
                    {text.tickets.played} {euros(row.playedCents)} · {text.tickets.won} {euros(row.grossCents)}
                  </span>
                </span>
                <Bars
                  bars={[
                    { series: 'played', share: fraction(row.playedCents, max) },
                    { series: 'won', share: fraction(row.grossCents, max) }
                  ]}
                />
              </button>
              {open ? <TicketDetail id={detailId} row={row} locale={locale} text={text.tickets} prizes={prizes} /> : null}
            </li>
          );
        })}
      </ul>
      <ChartLegend
        items={[
          { key: 'played', series: 'played', label: text.tickets.played },
          { key: 'won', series: 'won', label: text.tickets.won }
        ]}
      />
    </ChartFigure>
  );
}
