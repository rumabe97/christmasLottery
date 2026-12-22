'use client';

import { useEffect, useState } from 'react';
import { useRepeatTicket } from '@/lib/use-repeat-ticket';
import { openZone } from '@/lib/use-zone';

/**
 * A board ticket's "add again" (lib/repeat-ticket), as the form takes it: `onNumber` fills the
 * number while rendering, so nothing paints the old one first; then the amount — what is left to
 * choose — takes the keyboard with its text selected, and comes into view (smoothly unless
 * motion is reduced: base.css), its zone opened first if it was folded. Only the form that is
 * `here` moves the focus.
 */
export function useAddAgain(amountId: string, here: boolean, onNumber: (number: string) => void): void {
  const repeat = useRepeatTicket();
  const [taken, setTaken] = useState(repeat?.serial);

  if (repeat !== undefined && repeat.serial !== taken) {
    setTaken(repeat.serial);
    onNumber(repeat.number);
  }

  useEffect(() => {
    if (taken === undefined || !here) return;
    openZone('form');
    const field = document.getElementById(amountId);
    if (!(field instanceof HTMLInputElement)) return;
    field.focus({ preventScroll: true });
    field.select();
    field.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [taken, here, amountId]);
}
