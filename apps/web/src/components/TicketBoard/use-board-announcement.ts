import { roundCents } from '@christmas-lottery/lottery-engine';
import { useState } from 'react';
import { fill, formatEuros } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { useAnnouncement, type AnnouncementInput } from './use-announcement';

/** The board's live sentence about new wins, and the call that says prizes were just saved by hand. */
export function useBoardAnnouncement(
  locale: Locale,
  wonText: string,
  board: Pick<AnnouncementInput, 'snapshot' | 'tickets' | 'checked'>
): { announcement: string; onSaved: () => void } {
  const [saves, setSaves] = useState(0);
  const announcement = useAnnouncement({
    ...board,
    saves,
    describe: won =>
      won
        .map(ticket => fill(wonText, { number: ticket.number, amount: formatEuros(roundCents(ticket.result.grossCents), locale) }))
        .join('. ')
  });
  return {
    announcement,
    onSaved: () => {
      setSaves(count => count + 1);
    }
  };
}
