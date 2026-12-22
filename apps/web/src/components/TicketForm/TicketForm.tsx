'use client';

import type { NewTicket } from '@christmas-lottery/lottery-engine';
import { newTicketSchema } from '@christmas-lottery/lottery-engine';
import { useId, useState } from 'react';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { fill } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { parseEuroInput } from '@/lib/money';
import { useHolding } from '@/lib/use-holding';
import { useTickets } from '@/lib/use-tickets';
import type { TicketLabels } from '../Ticket/Ticket';
import { FormField } from './FormField';
import { TicketPreview } from './TicketPreview';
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

type Field = 'number' | 'wager';

/** Which fields a submission gets wrong, judged by the engine's own rules. */
function check(number: string, wager: string): { ticket?: NewTicket; errors: Set<Field> } {
  const parsed = newTicketSchema.safeParse({ number, wagerCents: parseEuroInput(wager) });
  if (parsed.success) return { ticket: parsed.data, errors: new Set() };
  return { errors: new Set(parsed.error.issues.map(issue => (issue.path[0] === 'number' ? 'number' : 'wager'))) };
}

/**
 * The page's one primary action: adds a number and what is played on it to the tickets kept on this
 * device, with the décimo drawn live — its digits fill the boxes as they are typed.
 */
export function TicketForm({ where, locale, text, ticketLabels }: TicketFormProps) {
  const id = useId();
  const { add } = useTickets();
  const [number, setNumber] = useState('');
  const [wager, setWager] = useState('20');
  const [errors, setErrors] = useState<Set<Field>>(new Set());
  const [typing, setTyping] = useState(false);
  // The number just added, said where a screen reader listens: the board it joins is further down.
  const [added, setAdded] = useState<string>();
  const holding = useHolding();
  if (holding !== (where === 'board')) return null;

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={event => {
        event.preventDefault();
        const result = check(number, wager);
        setErrors(result.errors);
        if (!result.ticket) {
          setAdded(undefined);
          // Focus goes to the first field to fix, so its error is read out with it.
          const first: Field = result.errors.has('number') ? 'number' : 'wager';
          document.getElementById(`${id}-${first}`)?.focus();
          return;
        }
        add(result.ticket);
        setAdded(result.ticket.number);
        setNumber('');
      }}
    >
      <fieldset className={styles.fields}>
        <legend className={styles.legend}>{text.legend}</legend>
        <div className={styles.layout}>
          <TicketPreview digits={number} wagerCents={parseEuroInput(wager)} labels={ticketLabels} locale={locale} typing={typing} />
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
              setAdded(undefined);
            }}
            onFocus={() => {
              setTyping(true);
            }}
            onBlur={() => {
              setTyping(false);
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
          <div className={styles.actions}>
            <button type="submit" className={styles.submit}>
              {text.submit}
            </button>
            <p className={styles.added} aria-live="polite">
              {added === undefined ? null : fill(text.added, { number: added })}
            </p>
          </div>
        </div>
      </fieldset>
    </form>
  );
}
