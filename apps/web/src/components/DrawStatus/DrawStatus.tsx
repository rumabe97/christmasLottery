import type { DrawSnapshot } from '@christmas-lottery/lottery-engine';
import type { ReactNode } from 'react';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { fill, formatDrawDate, formatDrawTime } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import type { DrawState } from '@/lib/use-draw';
import styles from './DrawStatus.module.css';

interface DrawStatusProps {
  locale: Locale;
  draw: DrawState;
  text: Dictionary['draw'];
  /** What a ticket has just won, read out by a screen reader; empty until something changes. */
  announcement: string;
  /** The band's one action, at its end: entering the prizes by hand (project 001, phase 3). */
  action?: ReactNode;
  /** Said when the results shown include prizes typed by hand. */
  byHand?: string | undefined;
  /** Said when the official results replaced a prize that was typed by hand. */
  replaced?: string | undefined;
}

function statusText(snapshot: DrawSnapshot, locale: Locale, text: Dictionary['draw']): string {
  switch (snapshot.status) {
    case 'not_started':
      return fill(text.status.notStarted, {
        date: formatDrawDate(snapshot.startsAt, locale),
        time: formatDrawTime(snapshot.startsAt, locale)
      });
    case 'in_progress':
      return text.status.inProgress;
    case 'finished':
      return text.status.finished;
    case 'final':
      return text.status.final;
  }
}

/** The status line and the time of the last update; "checking" until the first answer. */
function Summary({ snapshot, locale, text }: { snapshot: DrawSnapshot | undefined; locale: Locale; text: Dictionary['draw'] }) {
  return (
    <div className={styles.summary}>
      <p className={styles.status}>{snapshot ? statusText(snapshot, locale, text) : text.checking}</p>
      {snapshot?.updatedAt ? (
        <p className={styles.updated}>{fill(text.updated, { time: formatDrawTime(snapshot.updatedAt, locale) })}</p>
      ) : null}
    </div>
  );
}

/** What hand entry adds to the band: that some prizes were typed, and that the results then replaced some. */
function Notes({ byHand, replaced }: { byHand: string | undefined; replaced: string | undefined }) {
  return (
    <>
      {byHand ? <p className={styles.note}>{byHand}</p> : null}
      {replaced ? <p className={styles.note}>{replaced}</p> : null}
    </>
  );
}

/**
 * Where the draw stands, at the top of the board: its status, when the results were last
 * updated, the reminder that they are not official whenever any is shown, and a note when the
 * feed cannot be read (the last good results stay on screen).
 */
export function DrawStatus({ locale, draw, text, announcement, action, byHand, replaced }: DrawStatusProps) {
  const { snapshot, unavailable } = draw;
  const showsResults = snapshot !== undefined && snapshot.status !== 'not_started';
  const waiting = snapshot === undefined && !unavailable;

  return (
    <div className={styles.band} data-status={snapshot?.status} data-unavailable={unavailable || undefined}>
      {snapshot || waiting ? <Summary snapshot={snapshot} locale={locale} text={text} /> : null}
      {showsResults ? <p className={styles.provisional}>{text.provisional}</p> : null}
      {/* Always mounted, so a feed that fails mid-session is read out (not role="status": the
          board's undo notice is the page's status). */}
      <div aria-live="polite">{unavailable ? <p className={styles.unavailable}>{text.unavailable}</p> : null}</div>
      {/* Polite: the results replacing a hand entry mid-session is news worth hearing. */}
      <div aria-live="polite">
        <Notes byHand={byHand} replaced={replaced} />
      </div>
      {action}
      <div className={styles.announcer} aria-live="polite" data-announcer>
        {announcement}
      </div>
    </div>
  );
}
