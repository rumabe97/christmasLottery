'use client';

import type { DrawSnapshot } from '@christmas-lottery/lottery-engine';
import { drawSnapshotSchema } from '@christmas-lottery/lottery-engine';
import { useEffect, useState } from 'react';
import { nextPollDelay } from './poll-policy';

export interface DrawState {
  /** The last good answer; kept when a later one fails. Undefined until the first arrives. */
  snapshot: DrawSnapshot | undefined;
  /** The last request failed (503, network, or an answer that is not a snapshot). */
  unavailable: boolean;
}

const INITIAL: DrawState = { snapshot: undefined, unavailable: false };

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
 * The draw, kept fresh while it can change and someone is looking (research § 4): asked on
 * mount, again when the tab comes back into view, and on the schedule of poll-policy while it
 * stays visible. Never after the list is final. The request carries nothing about the tickets.
 */
export function useDraw(): DrawState {
  const [state, setState] = useState<DrawState>(INITIAL);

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
