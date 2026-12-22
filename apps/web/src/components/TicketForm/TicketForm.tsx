'use client';

import { useId, useState } from 'react';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { fill } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { parseEuroInput } from '@/lib/money';
import type { TicketField } from '@/lib/ticket-input';
import { firstWrong, readNewTicket } from '@/lib/ticket-input';
import { useHolding } from '@/lib/use-holding';
import { useTickets } from '@/lib/use-tickets';
import type { TicketLabels } from '../Ticket/Ticket';
import { AmountFields } from './AmountFields';
import { NumberField } from './NumberField';
import { TicketPreview } from './TicketPreview';
import { useAddAgain } from './use-add-again';
import styles from './TicketForm.module.css';

interface TicketFormProps {
  /**
   * Where this one stands: in the hero for a first visit, under the board for a device that
   * already holds tickets (lib/holding). The other place renders nothing, so the page has one form.
   */
  where: 'hero' | 'board';
  locale: Locale;
  text: Dictionary['form'];
  ticketLabels: TicketLabels;
}

/** What the live region under the button says: a number added, or one brought back to add again. */
type Notice = { kind: 'added' | 'again'; number: string } | undefined;

/**
 * The page's one primary action: adds a number, what is played on it and any donation to the
 * tickets kept on this device, with the décimo drawn live — its digits fill the boxes as they are
 * typed. A board ticket's "add again" brings its number here (lib/repeat-ticket).
 */
export function TicketForm({ where, locale, text, ticketLabels }: TicketFormProps) {
  const id = useId();
  const { add } = useTickets();
  const [number, setNumber] = useState('');
  const [wager, setWager] = useState('20');
  const [donation, setDonation] = useState('');
  const [errors, setErrors] = useState<ReadonlySet<TicketField>>(new Set());
  const [typing, setTyping] = useState(false);
  // Said where a screen reader listens: the board the number joins, or comes from, is elsewhere.
  const [notice, setNotice] = useState<Notice>();
  const here = useHolding() === (where === 'board');
  useAddAgain(`${id}-wager`, here, repeated => {
    setNumber(repeated);
    setErrors(new Set());
    setNotice({ kind: 'again', number: repeated });
  });

  if (!here) return null;

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={event => {
        event.preventDefault();
        const result = readNewTicket(number, wager, donation);
        setErrors(result.errors);
        if (!result.ticket) {
          setNotice(undefined);
          // Focus goes to the first field to fix, so its error is read out with it.
          const first = firstWrong(result.errors) ?? 'wager';
          document.getElementById(`${id}-${first}`)?.focus();
          return;
        }
        add(result.ticket);
        setNotice({ kind: 'added', number: result.ticket.number });
        setNumber('');
      }}
    >
      <fieldset className={styles.fields}>
        <legend className={styles.legend}>{text.legend}</legend>
        <div className={styles.layout}>
          <TicketPreview
            digits={number}
            wagerCents={parseEuroInput(wager)}
            donationCents={parseEuroInput(donation)}
            labels={ticketLabels}
            locale={locale}
            typing={typing}
          />
          <NumberField
            id={`${id}-number`}
            text={text}
            value={number}
            error={errors.has('number')}
            onValue={digits => {
              setNumber(digits);
              setNotice(undefined);
            }}
            onTyping={setTyping}
          />
          <AmountFields
            id={id}
            text={text}
            wager={wager}
            donation={donation}
            wagerError={errors.has('wager')}
            donationError={errors.has('donation')}
            onWager={setWager}
            onDonation={setDonation}
          />
          <div className={styles.actions}>
            <button type="submit" className={styles.submit}>
              {text.submit}
            </button>
            <p className={styles.added} aria-live="polite">
              {notice === undefined ? null : fill(notice.kind === 'added' ? text.added : text.again, { number: notice.number })}
            </p>
          </div>
        </div>
      </fieldset>
    </form>
  );
}
