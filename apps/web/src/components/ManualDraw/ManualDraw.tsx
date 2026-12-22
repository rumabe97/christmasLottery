'use client';

import type { DrawSlots } from '@christmas-lottery/lottery-engine';
import { useRef } from 'react';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { chooseZone } from '@/lib/use-zone';
import { Zone } from '../Zone/Zone';
import { ManualForm } from './ManualForm';
import styles from './ManualDraw.module.css';

interface ManualDrawProps {
  text: Dictionary['manual'];
  /** The summary's words: "Apuntar premios a mano". */
  label: string;
  /** What is kept on this device, to start the fields from. */
  initial: DrawSlots | undefined;
  onSave: (slots: DrawSlots) => void;
  onClear: () => void;
}

/**
 * The door to entering the top prizes by hand: a zone, closed on a first visit, that opens the
 * form in place. Its content stays mounted while closed, so closing it never loses what was typed.
 */
export function ManualDraw({ text, label, initial, onSave, onClear }: ManualDrawProps) {
  const toggle = useRef<HTMLElement>(null);

  return (
    <div className={styles.manual}>
      <Zone id="manual" summary={<span className={styles.label}>{label}</span>} summaryRef={toggle}>
        <ManualForm
          // The stored entry is read after the first paint: a new key starts the fields again
          // from it, so a save after a reload never overwrites prizes typed earlier.
          key={initial ? JSON.stringify(initial) : 'empty'}
          text={text}
          initial={initial}
          onSave={slots => {
            onSave(slots);
            // The form is done: closing it hands focus back to the summary that opened it.
            chooseZone('manual', false);
            toggle.current?.focus();
          }}
          onClear={() => {
            onClear();
            // The Clear button goes away with what it cleared: focus waits on the summary, which stays.
            toggle.current?.focus();
          }}
        />
      </Zone>
    </div>
  );
}
