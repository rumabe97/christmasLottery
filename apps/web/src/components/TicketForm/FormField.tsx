import type { InputHTMLAttributes } from 'react';
import styles from './TicketForm.module.css';

interface FormFieldProps extends Pick<InputHTMLAttributes<HTMLInputElement>, 'inputMode' | 'maxLength' | 'className' | 'pattern'> {
  id: string;
  label: string;
  hint: string;
  /** Shown, and the field marked invalid, only when set. */
  error: string | undefined;
  value: string;
  onValue: (value: string) => void;
}

/** A labelled text field with its hint and, after a failed submit, its error — both announced with it. */
export function FormField({ id, label, hint, error, value, onValue, ...input }: FormFieldProps) {
  const describedBy = error === undefined ? `${id}-hint` : `${id}-hint ${id}-error`;

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input
        {...input}
        id={id}
        autoComplete="off"
        value={value}
        aria-invalid={error !== undefined || undefined}
        aria-describedby={describedBy}
        onChange={event => {
          onValue(event.target.value);
        }}
      />
      <p id={`${id}-hint`} className={styles.hint}>
        {hint}
      </p>
      {error === undefined ? null : (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
