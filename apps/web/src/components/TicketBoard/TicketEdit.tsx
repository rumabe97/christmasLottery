'use client';

import type { Ticket } from '@christmas-lottery/lottery-engine';
import { useEffect, useId, useState } from 'react';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { fill } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { formatEuroInput } from '@/lib/money';
import type { TicketChanges, TicketField } from '@/lib/ticket-input';
import { firstWrong, readChanges } from '@/lib/ticket-input';
import { AmountFields } from '../TicketForm/AmountFields';
import { FormField } from '../TicketForm/FormField';
import styles from './TicketBoard.module.css';

interface TicketEditProps {
  ticket: Ticket;
  locale: Locale;
  text: { form: Dictionary['form']; board: Dictionary['board'] };
  onSave: (changes: TicketChanges) => void;
  /** Closes it unchanged: the cancel button, or Escape anywhere in it. */
  onCancel: () => void;
}

/**
 * A stored ticket's amounts, edited where the ticket stands: what each slip plays, its donation
 * and how many identical slips are held. Its number stays: another number is another ticket.
 * Opens with the amount in hand; refused fields say why, as the add form's do.
 */
export function TicketEdit({ ticket, locale, text, onSave, onCancel }: TicketEditProps) {
  const id = useId();
  const [wager, setWager] = useState(formatEuroInput(ticket.wagerCents, locale));
  const [donation, setDonation] = useState(ticket.donationCents > 0 ? formatEuroInput(ticket.donationCents, locale) : '');
  const [copies, setCopies] = useState(String(ticket.copies));
  const [errors, setErrors] = useState<ReadonlySet<TicketField>>(new Set());

  // Opening it moves the keyboard into it, to the amount, whose text is selected to be retyped.
  useEffect(() => {
    const field = document.getElementById(`${id}-wager`);
    if (field instanceof HTMLInputElement) {
      field.focus();
      field.select();
    }
  }, [id]);

  return (
    <form
      className={styles.edit}
      noValidate
      onKeyDown={event => {
        if (event.key === 'Escape') {
          event.preventDefault();
          onCancel();
        }
      }}
      onSubmit={event => {
        event.preventDefault();
        const result = readChanges(wager, donation, copies);
        setErrors(result.errors);
        if (result.changes) {
          onSave(result.changes);
          return;
        }
        document.getElementById(`${id}-${firstWrong(result.errors) ?? 'wager'}`)?.focus();
      }}
    >
      <fieldset className={styles.editFields}>
        <legend className={styles.editLegend}>{fill(text.board.editLabel, { number: ticket.number })}</legend>
        <AmountFields
          id={id}
          text={text.form}
          wager={wager}
          donation={donation}
          wagerError={errors.has('wager')}
          donationError={errors.has('donation')}
          onWager={setWager}
          onDonation={setDonation}
        />
        <FormField
          id={`${id}-copies`}
          inputMode="numeric"
          label={text.form.copiesLabel}
          hint={text.form.copiesHint}
          error={errors.has('copies') ? text.form.errorCopies : undefined}
          value={copies}
          onValue={setCopies}
        />
      </fieldset>
      <div className={styles.editActions}>
        {/* On a narrow card the full words cannot sit beside cancel: the short one shows, and on the
            narrowest (a phone at 200 % text) a check mark alone. The name is the full words always,
            which begin with the short one in every language. */}
        <button type="submit" className={styles.secondary} aria-label={text.board.save} title={text.board.save}>
          <svg className={styles.saveIcon} viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4.5 10.5l3.5 3.5 7.5-8" />
          </svg>
          <span className={styles.saveFull}>{text.board.save}</span>
          <span className={styles.saveShort}>{text.board.saveShort}</span>
        </button>
        <button type="button" className={styles.action} title={text.board.cancel} onClick={onCancel}>
          <svg className={styles.actionIcon} viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5 5l10 10M15 5L5 15" />
          </svg>
          <span className={styles.cancelLabel}>{text.board.cancel}</span>
        </button>
      </div>
    </form>
  );
}
