import styles from './TicketBoard.module.css';

interface BoardHeadingProps {
  heading: string;
  /** How many tickets and what they cost in all; left out while there are none. */
  count: string | undefined;
  /** Why the order changed once the draw started; left out until it has. */
  order: string | undefined;
}

/** The board's title, with what it holds and the order it is in beside it. */
export function BoardHeading({ heading, count, order }: BoardHeadingProps) {
  return (
    <div className={styles.heading}>
      <h2 id="board-heading">{heading}</h2>
      {count === undefined ? null : (
        <div className={styles.meta}>
          <p className={styles.count}>{count}</p>
          {order === undefined ? null : <p className={styles.order}>{order}</p>}
        </div>
      )}
    </div>
  );
}
