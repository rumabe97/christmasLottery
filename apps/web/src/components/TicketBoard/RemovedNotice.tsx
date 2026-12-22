import styles from './TicketBoard.module.css';

interface RemovedNoticeProps {
  message: string;
  undoLabel: string;
  onUndo: () => void;
}

/** Says what was removed and offers it back — a removal is never silent and never final at once. */
export function RemovedNotice({ message, undoLabel, onUndo }: RemovedNoticeProps) {
  return (
    <div className={styles.notice}>
      <p>{message}</p>
      <button type="button" className={styles.secondary} onClick={onUndo}>
        {undoLabel}
      </button>
    </div>
  );
}
