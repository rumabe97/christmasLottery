import type { Dictionary } from '@/i18n/dictionaries/es';
import { FormField } from './FormField';
import styles from './TicketForm.module.css';

interface NumberFieldProps {
  id: string;
  text: Pick<Dictionary['form'], 'numberLabel' | 'numberHint' | 'errorNumber'>;
  value: string;
  error: boolean;
  /** Digits only, five at most, whatever was typed or pasted. */
  onValue: (digits: string) => void;
  /** Whether it has the keyboard: the décimo being drawn shows a caret meanwhile. */
  onTyping: (typing: boolean) => void;
}

/** The number, in the monospaced digits a décimo prints. */
export function NumberField({ id, text, value, error, onValue, onTyping }: NumberFieldProps) {
  return (
    <FormField
      id={id}
      className={styles.number}
      inputMode="numeric"
      pattern="[0-9]*"
      maxLength={5}
      label={text.numberLabel}
      hint={text.numberHint}
      error={error ? text.errorNumber : undefined}
      value={value}
      onValue={typed => {
        onValue(typed.replace(/\D/gu, '').slice(0, 5));
      }}
      onFocus={() => {
        onTyping(true);
      }}
      onBlur={() => {
        onTyping(false);
      }}
    />
  );
}
