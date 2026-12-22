'use client';

import { useId, useState } from 'react';
import type { Dictionary } from '@/i18n/dictionaries/es';
import type { Locale } from '@/i18n/locales';
import { parseEuroInput } from '@/lib/money';
import type { TicketField } from '@/lib/ticket-input';
import { copiesOf, firstWrong, readNewTicket } from '@/lib/ticket-input';
import { useHolding } from '@/lib/use-holding';
import { useTickets } from '@/lib/use-tickets';
import { AmountFields } from './AmountFields';
import type { Notice } from './FormSubmit';
import { FormSubmit } from './FormSubmit';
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
  ticketLabels: Dictionary['ticket'];
}

/**
 * The page's one primary action: adds a number, what is played on it, any donation and how many
 * identical slips to the tickets kept on this device, with the décimo drawn live — its digits fill
 * the boxes as they are typed. A board ticket's "add again" brings its number here
 * (lib/repeat-ticket). The slips go back to one after each add and each "add again", where the
 * amount stays: the next slip is usually another one, played the same.
 */
export function TicketForm({ where, locale, text, ticketLabels }: TicketFormProps) {
  const id = useId();
  const { add } = useTickets();
  const [number, setNumber] = useState('');
  const [wager, setWager] = useState('20');
  const [donation, setDonation] = useState('');
  const [copies, setCopies] = useState('1');
  const [errors, setErrors] = useState<ReadonlySet<TicketField>>(new Set());
  const [typing, setTyping] = useState(false);
  // Said where a screen reader listens: the board the number joins, or comes from, is elsewhere.
  const [notice, setNotice] = useState<Notice>();
  const here = useHolding() === (where === 'board');
  useAddAgain(`${id}-wager`, here, repeated => {
    setNumber(repeated);
    setCopies('1');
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
        const result = readNewTicket(number, wager, donation, copies);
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
        setCopies('1');
      }}
    >
      <fieldset className={styles.fields}>
        <legend className={styles.legend}>{text.legend}</legend>
        <div className={styles.layout}>
          <TicketPreview
            digits={number}
            wagerCents={parseEuroInput(wager)}
            donationCents={parseEuroInput(donation)}
            copies={copiesOf(copies)}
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
            copies={copies}
            errors={errors}
            onWager={setWager}
            onDonation={setDonation}
            onCopies={setCopies}
          />
          <FormSubmit text={text} notice={notice} />
        </div>
      </fieldset>
    </form>
  );
}
