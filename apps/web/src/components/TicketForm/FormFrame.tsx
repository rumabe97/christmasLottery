import type { ReactNode } from 'react';
import { Zone } from '../Zone/Zone';
import styles from './TicketForm.module.css';

interface FormFrameProps {
  /** The heading's id, which names the form. */
  headingId: string;
  legend: string;
  /** The décimo being drawn, the fields and the button, laid out side by side on a wide form. */
  children: ReactNode;
}

/**
 * The add form's zone, which folds: its heading is the summary, and the fields are one group
 * named by the same words (the legend, for a screen reader: the heading says it on screen).
 */
export function FormFrame({ headingId, legend, children }: FormFrameProps) {
  return (
    <Zone
      id="form"
      summary={
        <h2 id={headingId} className={styles.legend}>
          {legend}
        </h2>
      }
    >
      <fieldset className={styles.fields}>
        <legend className="visually-hidden">{legend}</legend>
        <div className={styles.layout}>{children}</div>
      </fieldset>
    </Zone>
  );
}
