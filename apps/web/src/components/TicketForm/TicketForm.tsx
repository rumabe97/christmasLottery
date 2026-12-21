'use client';

import type { NewTicket } from '@christmas-lottery/lottery-engine';
import { DECIMO_PRICE_CENTS, newTicketSchema } from '@christmas-lottery/lottery-engine';
import { useId, useState } from 'react';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { formatEuros } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { parseEuroInput } from '@/lib/money';
import type { TicketLabels } from '../Ticket/Ticket';
import { Ticket } from '../Ticket/Ticket';
import { FormField } from './FormField';
import styles from './TicketForm.module.css';

interface TicketFormProps {
  locale: Locale;
  text: Dictionary['form'];
  ticketLabels: TicketLabels;
  onAdd: (ticket: NewTicket) => void;
}

type Field = 'number' | 'wager';

/** Which fields a submission gets wrong, judged by the engine's own rules. */
function check(number: string, wager: string): { ticket?: NewTicket; errors: Set<Field> } {
  const parsed = newTicketSchema.safeParse({ number, wagerCents: parseEuroInput(wager) });
  if (parsed.success) return { ticket: parsed.data, errors: new Set() };
  return { errors: new Set(parsed.error.issues.map(issue => (issue.path[0] === 'number' ? 'number' : 'wager'))) };
}

/** Adds a number and what is played on it, with the décimo drawn live as it is typed. */
export function TicketForm({ locale, text, ticketLabels, onAdd }: TicketFormProps) {
  const id = useId();
  const [number, setNumber] = useState('');
  const [wager, setWager] = useState('20');
  const [errors, setErrors] = useState<Set<Field>>(new Set());
  const wagerCents = parseEuroInput(wager);

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={event => {
        event.preventDefault();
        const result = check(number, wager);
        setErrors(result.errors);
        if (!result.ticket) {
          // Focus goes to the first field to fix, so its error is read out with it.
          const first: Field = result.errors.has('number') ? 'number' : 'wager';
          document.getElementById(`${id}-${first}`)?.focus();
          return;
        }
        onAdd(result.ticket);
        setNumber('');
      }}
    >
      <fieldset className={styles.fields}>
        <legend className={styles.legend}>{text.legend}</legend>
        <FormField
          id={`${id}-number`}
          className={styles.number}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={5}
          label={text.numberLabel}
          hint={text.numberHint}
          error={errors.has('number') ? text.errorNumber : undefined}
          value={number}
          onValue={value => {
            setNumber(value.replace(/\D/gu, '').slice(0, 5));
          }}
        />
        <FormField
          id={`${id}-wager`}
          inputMode="decimal"
          label={text.wagerLabel}
          hint={text.wagerHint}
          error={errors.has('wager') ? text.errorWager : undefined}
          value={wager}
          onValue={setWager}
        />
        <button type="submit" className={styles.submit}>
          {text.submit}
        </button>
      </fieldset>
      <div className={styles.preview} aria-hidden="true">
        <Ticket
          digits={number}
          price={formatEuros(DECIMO_PRICE_CENTS, locale)}
          wager={wagerCents === undefined ? '—' : formatEuros(wagerCents, locale)}
          labels={ticketLabels}
        />
      </div>
    </form>
  );
}
