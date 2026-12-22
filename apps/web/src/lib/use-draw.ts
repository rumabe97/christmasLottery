'use client';

import type { DrawSnapshot, SlotId } from '@christmas-lottery/lottery-engine';
import { drawSnapshotSchema, mergeManual } from '@christmas-lottery/lottery-engine';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { madridYear } from './draw-feed';
import { nextPollDelay } from './poll-policy';
import { useManualDraw } from './use-manual-draw';

/** What the feed has said, as the last requests left it. */
interface FeedState {
  /** The last good answer; kept when a later one fails. Undefined until the first arrives. */
  snapshot: DrawSnapshot | undefined;
  /** The last request failed (503, network, or an answer that is not a snapshot). */
  unavailable: boolean;
}

export interface DrawState extends FeedState {
  /** The prizes typed by hand that the feed's results then replaced, to say so. */
  replaced: SlotId[];
  /**
   * The feed has answered at least once, well or badly. Until then a snapshot can hold only the
   * prizes typed by hand, so what it says of a ticket may change the moment the feed speaks.
   */
  feedRead: boolean;
}

const INITIAL: FeedState = { snapshot: undefined, unavailable: false };

/** One request to the draw route: a validated snapshot, or undefined for any failure. */
async function requestDraw(): Promise<DrawSnapshot | undefined> {
  try {
    // no-store: the browser must not answer a poll from its own cache (stale-while-revalidate would
    // show the previous snapshot); the CDN still serves one cached answer to every visitor.
    const response = await fetch('/api/draw', { cache: 'no-store', headers: { accept: 'application/json' } });
    if (!response.ok) return undefined;
    const parsed = drawSnapshotSchema.safeParse(await response.json());
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The feed's draw, kept fresh while it can change and someone is looking (research § 4): asked
 * on mount, again when the tab comes back into view, and on the schedule of poll-policy while
 * it stays visible. Never after the list is final. The request carries nothing about the tickets.
 */
function useFeed(): FeedState {
  const [state, setState] = useState<FeedState>(INITIAL);

  useEffect(() => {
    let latest = INITIAL;
    let timer: number | undefined;
    let loading = false;
    let active = true;

    const schedule = (): void => {
      window.clearTimeout(timer);
      if (document.visibilityState !== 'visible') return;
      const delay = nextPollDelay(latest.snapshot, Date.now());
      if (delay !== null) timer = window.setTimeout(() => void load(), delay);
    };

    const load = async (): Promise<void> => {
      if (loading) return;
      loading = true;
      const snapshot = await requestDraw();
      loading = false;
      if (!active) return;
      latest = snapshot === undefined ? { snapshot: latest.snapshot, unavailable: true } : { snapshot, unavailable: false };
      setState(latest);
      schedule();
    };

    const onVisibility = (): void => {
      if (document.visibilityState !== 'visible') window.clearTimeout(timer);
      else if (latest.snapshot?.status !== 'final') void load();
    };

    void load();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      active = false;
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return state;
}

const noSubscription = (): (() => void) => () => undefined;

/** The year of the draw, read in the browser only: the server has no clock a static page may read. */
function useDrawYear(): number | undefined {
  return useSyncExternalStore(
    noSubscription,
    () => madridYear(new Date()),
    () => undefined
  );
}

/**
 * The draw a ticket is checked against: the feed's, with the prizes typed by hand where the
 * feed lacks them (spec US3). The feed wins wherever it has spoken; with neither, nothing.
 */
export function useDraw(): DrawState {
  const feed = useFeed();
  const { manual } = useManualDraw();
  const year = useDrawYear();

  return useMemo(() => {
    const merged = year === undefined ? null : mergeManual(feed.snapshot ?? null, manual, year);
    return {
      snapshot: merged?.snapshot ?? feed.snapshot,
      unavailable: feed.unavailable,
      replaced: merged?.replaced ?? [],
      feedRead: feed.snapshot !== undefined || feed.unavailable
    };
  }, [feed, manual, year]);
}
