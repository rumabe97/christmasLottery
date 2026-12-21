'use client';

import type { Dictionary } from '@/i18n/dictionaries/es';
import { fill } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { slotLabel } from '@/lib/slot-label';
import type { DrawState } from '@/lib/use-draw';
import { useManualDraw } from '@/lib/use-manual-draw';
import { DrawStatus } from '../DrawStatus/DrawStatus';
import { ManualDraw } from '../ManualDraw/ManualDraw';

interface BoardStatusProps {
  locale: Locale;
  text: Pick<Dictionary, 'draw' | 'manual'>;
  draw: DrawState;
  announcement: string;
}

/** The draw's status band with what hand entry adds to it: its door, its mark and the notice of a replaced entry. */
export function BoardStatus({ locale, text, draw, announcement }: BoardStatusProps) {
  const { manual, save, clear } = useManualDraw();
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
      announcement={announcement}
      byHand={draw.snapshot?.source === 'manual' ? text.manual.enteredByHand : undefined}
      replaced={replaced}
      action={
        <ManualDraw
          text={text.manual}
          label={text.draw.enterByHand}
          prominent={draw.unavailable}
          initial={manual?.slots}
          onSave={save}
          onClear={clear}
        />
      }
    />
  );
}
