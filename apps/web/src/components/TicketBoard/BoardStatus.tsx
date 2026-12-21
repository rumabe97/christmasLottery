'use client';

import { useRef, useState } from 'react';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { fill } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { slotLabel } from '@/lib/slot-label';
import type { DrawState } from '@/lib/use-draw';
import { useManualDraw } from '@/lib/use-manual-draw';
import { DrawStatus } from '../DrawStatus/DrawStatus';
import { ManualDraw } from '../ManualDraw/ManualDraw';

/** How long the saved or cleared message stays in the live region before wins are read again. */
const NOTICE_MS = 5000;

interface BoardStatusProps {
  locale: Locale;
  text: Pick<Dictionary, 'draw' | 'manual'>;
  draw: DrawState;
  announcement: string;
  /** Prizes were just saved by hand: what they win is news to announce. */
  onSaved: () => void;
}

/** The draw's status band with what hand entry adds to it: its door, its mark and the notice of a replaced entry. */
export function BoardStatus({ locale, text, draw, announcement, onSaved }: BoardStatusProps) {
  const { manual, save, clear } = useManualDraw();
  // Saving or clearing changes tickets far below the button: say so where a screen reader listens.
  const [notice, setNotice] = useState<string>();
  const timer = useRef<number>(undefined);
  const tell = (message: string): void => {
    setNotice(message);
    // A second save restarts the wait instead of being cut short by the first one's timer.
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setNotice(undefined);
    }, NOTICE_MS);
  };
  const replaced =
    draw.replaced.length > 0
      ? fill(text.manual.replaced, {
          slots: new Intl.ListFormat(locale, { type: 'conjunction' }).format(draw.replaced.map(id => slotLabel(id, text.manual.labels)))
        })
      : undefined;

  return (
    <DrawStatus
      locale={locale}
      draw={draw}
      text={text.draw}
      announcement={notice ?? announcement}
      byHand={draw.snapshot?.source === 'manual' ? text.manual.enteredByHand : undefined}
      replaced={replaced}
      action={
        <ManualDraw
          text={text.manual}
          label={text.draw.enterByHand}
          initial={manual?.slots}
          onSave={slots => {
            save(slots);
            onSaved();
            tell(text.manual.saved);
          }}
          onClear={() => {
            clear();
            tell(text.manual.cleared);
          }}
        />
      }
    />
  );
}
