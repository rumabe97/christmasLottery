'use client';

import type { DrawSlots, SlotId } from '@christmas-lottery/lottery-engine';
import { SLOT_IDS } from '@christmas-lottery/lottery-engine';
import { useId, useState } from 'react';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { checkManualEntry, slotTexts } from '@/lib/manual-entry';
import type { SlotErrors, SlotTexts } from '@/lib/manual-entry';
import { slotLabel } from '@/lib/slot-label';
import { FormField } from '../TicketForm/FormField';
import fieldStyles from '../TicketForm/TicketForm.module.css';
import styles from './ManualDraw.module.css';

interface ManualFormProps {
  text: Dictionary['manual'];
  initial: DrawSlots | undefined;
  onSave: (slots: DrawSlots) => void;
  onClear: () => void;
}

const GROUPS = [
  { key: 'top', ids: ['first', 'second', 'third'] },
  { key: 'fourth', ids: ['fourth1', 'fourth2'] },
  { key: 'fifth', ids: ['fifth1', 'fifth2', 'fifth3', 'fifth4', 'fifth5', 'fifth6', 'fifth7', 'fifth8'] }
] as const satisfies readonly { key: keyof Dictionary['manual']['groups']; ids: readonly SlotId[] }[];

/** The thirteen fields, five-digit numbers grouped by prize, with the same checks as the ticket form. */
export function ManualForm({ text, initial, onSave, onClear }: ManualFormProps) {
  const uid = useId();
  const [texts, setTexts] = useState<SlotTexts>(() => slotTexts(initial));
  const [errors, setErrors] = useState<SlotErrors>({});

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={event => {
        event.preventDefault();
        const result = checkManualEntry(texts);
        setErrors(result.errors);
        if (result.slots) {
          onSave(result.slots);
          return;
        }
        // Focus goes to the first field to fix, so its error is read out with it.
        const first = SLOT_IDS.find(id => result.errors[id] !== undefined);
        if (first) document.getElementById(`${uid}-${first}`)?.focus();
      }}
    >
      <fieldset className={styles.fields} aria-describedby={`${uid}-hint`}>
        <legend className={styles.legend}>{text.legend}</legend>
        <div className={styles.intro}>
          <p>{text.intro}</p>
          {/* Clearing is offered only when something is kept, as a quiet action beside the
              intro: Save stays the form's one button at its foot. */}
          {initial ? (
            <button
              type="button"
              className={styles.clear}
              onClick={() => {
                onClear();
                setTexts(slotTexts(undefined));
                setErrors({});
              }}
            >
              {text.clear}
            </button>
          ) : null}
        </div>
        <p id={`${uid}-hint`} className={styles.hint}>
          {text.hint}
        </p>
        {GROUPS.map(group => (
          <fieldset key={group.key} className={styles.group}>
            <legend className={styles.groupLegend}>{text.groups[group.key]}</legend>
            <div className={styles.grid}>
              {group.ids.map(id => (
                <FormField
                  key={id}
                  id={`${uid}-${id}`}
                  className={fieldStyles.number}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={5}
                  label={slotLabel(id, text.labels)}
                  error={errors[id] === undefined ? undefined : errors[id] === 'duplicate' ? text.errorDuplicate : text.errorFormat}
                  value={texts[id]}
                  onValue={value => {
                    setTexts({ ...texts, [id]: value.replace(/\D/gu, '').slice(0, 5) });
                  }}
                />
              ))}
            </div>
          </fieldset>
        ))}
      </fieldset>
      <div className={styles.actions}>
        <button type="submit" className={styles.save}>
          {text.save}
        </button>
      </div>
    </form>
  );
}
