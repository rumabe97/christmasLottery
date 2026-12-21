'use client';

import { useId, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import styles from './Header.module.css';

const subscribeNothing = (): (() => void) => () => undefined;

interface HeaderMenuProps {
  /** Which menu this is: each anchors its panel to its own button. */
  anchor: 'language' | 'theme';
  /** What the button shows; its text is the menu's accessible name. */
  trigger: ReactNode;
  children: ReactNode;
}

/**
 * A button that opens a panel, with the platform's popover: it opens, closes on Escape or a tap
 * outside, sits above everything (nothing can clip it) and needs no script, so the language
 * links work in a browser that runs none. A client component for its id and its open state.
 */
export function HeaderMenu({ anchor, trigger, children }: HeaderMenuProps) {
  const id = useId();
  // The popover's own state, mirrored so the button can say whether its panel is open.
  const [open, setOpen] = useState(false);
  // Without script the browser reports the popover's state itself; only a hydrated page, which
  // follows onToggle, may say it explicitly.
  const hydrated = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false
  );

  return (
    <>
      <button type="button" className={styles.trigger} data-anchor={anchor} popoverTarget={id} aria-expanded={hydrated ? open : undefined}>
        {trigger}
        <svg className={styles.chevron} viewBox="0 0 20 20" aria-hidden="true">
          <path d="M5 8l5 5 5-5" />
        </svg>
      </button>
      <div
        id={id}
        popover="auto"
        className={styles.panel}
        data-anchor={anchor}
        onToggle={event => {
          setOpen(event.newState === 'open');
        }}
      >
        {children}
      </div>
    </>
  );
}
