'use client';

import type { ReactNode, RefObject } from 'react';
import { chooseZone, useZoneOpen } from '@/lib/use-zone';
import type { ZoneId } from '@/lib/zones';
import styles from './Zone.module.css';

interface ZoneProps {
  id: ZoneId;
  /**
   * What the zone is called, inside its <summary>: its heading, and beside it anything short
   * that says what it holds. Phrasing or heading content only, as a <summary> allows.
   */
  summary: ReactNode;
  /** For a zone that hands the keyboard back to its summary once it closes itself. */
  summaryRef?: RefObject<HTMLElement | null>;
  children: ReactNode;
}

/**
 * One of the page's big zones, folded or unfolded by its summary: a native <details>, so it works
 * without script and a keyboard and a screen reader get it for free. Its state is kept on this
 * device (lib/zones), and a zone folded on the last visit is folded from the first paint.
 */
export function Zone({ id, summary, summaryRef, children }: ZoneProps) {
  const open = useZoneOpen(id);

  return (
    <details
      className={styles.zone}
      data-zone={id}
      open={open}
      onToggle={event => {
        // The browser's own toggle is the one source of truth: a click, Enter or Space on the
        // summary, find in page, a script. The summary has no handler of its own, so nothing
        // re-renders the open state before the default action runs and flips it back.
        const now = event.currentTarget.open;
        if (now !== open) chooseZone(id, now);
      }}
    >
      <summary ref={summaryRef} className={styles.summary}>
        {summary}
        <svg className={styles.chevron} viewBox="0 0 20 20" aria-hidden="true">
          <path d="M6 8l4 4 4-4" />
        </svg>
      </summary>
      <div className={styles.body}>{children}</div>
    </details>
  );
}
