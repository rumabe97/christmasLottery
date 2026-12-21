'use client';

import type { DrawSlots } from '@christmas-lottery/lottery-engine';
import { useId, useRef, useState } from 'react';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { ManualForm } from './ManualForm';
import styles from './ManualDraw.module.css';

interface ManualDrawProps {
  text: Dictionary['manual'];
  /** The button's words: "Apuntar premios a mano". */
  label: string;
  /** The feed is down: the way in is the page's one filled button instead of a quiet one. */
  prominent: boolean;
  /** What is kept on this device, to start the fields from. */
  initial: DrawSlots | undefined;
  onSave: (slots: DrawSlots) => void;
  onClear: () => void;
}

/** The door to entering the top prizes by hand: a button that opens the form in place. */
export function ManualDraw({ text, label, prominent, initial, onSave, onClear }: ManualDrawProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const toggle = useRef<HTMLButtonElement>(null);

  return (
    <div className={styles.manual}>
      <button
        ref={toggle}
        type="button"
        className={styles.toggle}
        data-prominent={(prominent && !open) || undefined}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          setOpen(!open);
        }}
      >
        {label}
      </button>
      <div id={panelId} hidden={!open}>
        {open ? (
          <ManualForm
            text={text}
            initial={initial}
            onSave={slots => {
              onSave(slots);
              // The form is done: closing it hands focus back to the button that opened it.
              setOpen(false);
              toggle.current?.focus();
            }}
            onClear={onClear}
          />
        ) : null}
      </div>
    </div>
  );
}
