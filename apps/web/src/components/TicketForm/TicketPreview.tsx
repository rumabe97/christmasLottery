import { DECIMO_PRICE_CENTS } from '@christmas-lottery/lottery-engine';
import { formatEuros } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import type { TicketLabels } from '../Ticket/Ticket';
import { Ticket } from '../Ticket/Ticket';
import styles from './TicketForm.module.css';

interface TicketPreviewProps {
  digits: string;
  /** What is played, once the field reads as an amount. */
  wagerCents: number | undefined;
  labels: TicketLabels;
  locale: Locale;
  /** The number's field has the keyboard: the next box shows a caret. */
  typing: boolean;
}

/** The décimo being written, drawn for the eye only: the fields say the same to a screen reader. */
export function TicketPreview({ digits, wagerCents, labels, locale, typing }: TicketPreviewProps) {
  return (
    <div className={styles.preview} aria-hidden="true">
      <Ticket
        digits={digits}
        price={formatEuros(DECIMO_PRICE_CENTS, locale)}
        wager={wagerCents === undefined ? '—' : formatEuros(wagerCents, locale)}
        labels={labels}
        caret={typing}
      />
    </div>
  );
}
