import { DECIMO_PRICE_CENTS } from '@christmas-lottery/lottery-engine';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { formatEuros } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { copiesFacts } from '@/lib/ticket-copies';
import { Ticket } from '../Ticket/Ticket';
import styles from './TicketForm.module.css';

interface TicketPreviewProps {
  digits: string;
  /** What is played, once the field reads as an amount. */
  wagerCents: number | undefined;
  /** The donation, once its field reads as an amount above 0; otherwise the décimo shows none. */
  donationCents: number | undefined;
  /** How many slips, as copiesOf reads the field: ×N shows, as on the board, only above one. */
  copies: number;
  labels: Dictionary['ticket'];
  locale: Locale;
  /** The number's field has the keyboard: the next box shows a caret. */
  typing: boolean;
}

/** The décimo being written, drawn for the eye only: the fields say the same to a screen reader. */
export function TicketPreview({ digits, wagerCents, donationCents, copies, labels, locale, typing }: TicketPreviewProps) {
  return (
    <div className={styles.preview} aria-hidden="true">
      <Ticket
        digits={digits}
        price={formatEuros(DECIMO_PRICE_CENTS, locale)}
        wager={wagerCents === undefined ? '—' : formatEuros(wagerCents, locale)}
        donation={donationCents !== undefined && donationCents > 0 ? formatEuros(donationCents, locale) : undefined}
        copies={copiesFacts({ copies, wagerCents, donationCents: donationCents ?? 0 }, labels.copiesValue, locale)}
        labels={labels}
        caret={typing}
      />
    </div>
  );
}
