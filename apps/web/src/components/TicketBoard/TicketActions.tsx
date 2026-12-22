import type { Ref } from 'react';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { fill } from '@/i18n/format';
import styles from './TicketBoard.module.css';

interface TicketActionsProps {
  number: string;
  text: Dictionary['board'];
  /** The edit button, so the focus can come back to it when the edit closes. */
  editRef: Ref<HTMLButtonElement>;
  onEdit: () => void;
  onAgain: () => void;
  onRemove: () => void;
}

// Drawn in the text's colour, 20 units square: a pencil; two sheets, one over the other (this
// number once more); a bin.
const ICONS = {
  edit: 'M12.5 4.5l3 3L7 16H4v-3zM11 6l3 3',
  again: 'M7.5 7.5h8.5v8.5H7.5zM4 12.5V4h8.5',
  remove: 'M4 6h12M8 6V4h4v2M6 6l1 10h6l1-10'
} as const;

function Action({
  kind,
  label,
  name,
  onClick,
  buttonRef
}: {
  kind: keyof typeof ICONS;
  label: string;
  name: string;
  onClick: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
}) {
  return (
    <button ref={buttonRef} type="button" className={styles.action} data-action={kind} aria-label={name} title={name} onClick={onClick}>
      <svg className={styles.actionIcon} viewBox="0 0 20 20" aria-hidden="true">
        <path d={ICONS[kind]} />
      </svg>
      <span className={styles.actionLabel}>{label}</span>
    </button>
  );
}

/**
 * A board ticket's three actions, side by side in its foot, never stacked: edit its amounts, add
 * its number again, remove it. Each is a picture and a short word; on a narrow card (a phone, or
 * large text) the word steps aside and the picture stays, a 44 px target. Each name begins with
 * its word and adds the number, which a list of cards needs.
 */
export function TicketActions({ number, text, editRef, onEdit, onAgain, onRemove }: TicketActionsProps) {
  return (
    <div className={styles.actions}>
      <Action kind="edit" label={text.edit} name={fill(text.editLabel, { number })} onClick={onEdit} buttonRef={editRef} />
      <Action kind="again" label={text.again} name={fill(text.againLabel, { number })} onClick={onAgain} />
      <Action kind="remove" label={text.removeShort} name={fill(text.remove, { number })} onClick={onRemove} />
    </div>
  );
}
