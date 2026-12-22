import type { Dictionary } from '@/i18n/dictionaries/es';
import { fill } from '@/i18n/format';
import styles from './TicketForm.module.css';

/** What the live region under the button says: a number added, or one brought back to add again. */
export type Notice = { kind: 'added' | 'again'; number: string } | undefined;

interface FormSubmitProps {
  text: Pick<Dictionary['form'], 'submit' | 'added' | 'again'>;
  notice: Notice;
}

/**
 * The form's one filled button, and under it a live region: the board the number joins, or comes
 * from, is elsewhere, so it is said where a screen reader listens.
 */
export function FormSubmit({ text, notice }: FormSubmitProps) {
  return (
    <div className={styles.actions}>
      <button type="submit" className={styles.submit}>
        {text.submit}
      </button>
      <p className={styles.added} aria-live="polite">
        {notice === undefined ? null : fill(notice.kind === 'added' ? text.added : text.again, { number: notice.number })}
      </p>
    </div>
  );
}
