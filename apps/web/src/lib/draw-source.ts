import 'server-only';
import type { FeedResult } from '@christmas-lottery/lottery-engine';
import { env } from '@/env';
import { readDraw } from './draw-feed';

/** Upstream gets 8 s; past that the route answers 503 rather than keep a visitor waiting. */
const TIMEOUT_MS = 8000;

class FeedHttpError extends Error {
  override readonly name = 'FeedHttpError';

  constructor(readonly status: number) {
    super(`feed answered ${String(status)}`);
  }
}

/** One file of the public feed. Fresh every time: the CDN, not this server, caches the route. */
async function readFeedFile(url: string): Promise<unknown> {
  const response = await fetch(url, {
    cache: 'no-store',
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  if (response.status === 404) return undefined;
  if (!response.ok) throw new FeedHttpError(response.status);
  return response.json();
}

/** The draw as the feed tells it now, parsed and reconciled by the engine, or its refusal. */
export function fetchDraw(): Promise<FeedResult> {
  return readDraw(readFeedFile, env.DRAW_FEED_URL, new Date());
}
