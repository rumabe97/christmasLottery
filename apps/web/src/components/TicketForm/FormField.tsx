import type { InputHTMLAttributes } from 'react';
import styles from './TicketForm.module.css';

interface FormFieldProps extends Pick<
  InputHTMLAttributes<HTMLInputElement>,
  'inputMode' | 'maxLength' | 'className' | 'pattern' | 'onFocus' | 'onBlur'
> {
  id: string;
  label: string;
  /** Left out where one hint serves a whole group of fields. */
  hint?: string;
  /** Shown, and the field marked invalid, only when set. */
  error: string | undefined;
  value: string;
  onValue: (value: string) => void;
}

/** A labelled text field with its hint and, after a failed submit, its error — both announced with it. */
export function FormField({ id, label, hint, error, value, onValue, ...input }: FormFieldProps) {
  const ids = [hint === undefined ? undefined : `${id}-hint`, error === undefined ? undefined : `${id}-error`].filter(
    part => part !== undefined
  );

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input
        {...input}
        id={id}
        autoComplete="off"
        value={value}
        aria-invalid={error !== undefined || undefined}
        aria-describedby={ids.length > 0 ? ids.join(' ') : undefined}
        onChange={event => {
          onValue(event.target.value);
        }}
      />
      {hint === undefined ? null : (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
      {error === undefined ? null : (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
