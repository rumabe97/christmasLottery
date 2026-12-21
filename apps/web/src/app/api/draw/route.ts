import { connection } from 'next/server';
import { fetchDraw } from '@/lib/draw-source';

/** 15 s at the CDN plus a 30 s poll keeps a published prize under a minute from the screen (SC-002). */
const FRESH = 'public, s-maxage=15, stale-while-revalidate=15';

function unavailable(): Response {
  return Response.json({ code: 'draw_unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
}

/**
 * The draw's public results (contracts/draw-api.md). Public by design: it reads no input and
 * serves only what the feed publishes. The CDN keeps an answer 15 s, so the feed is asked at most
 * four times a minute whatever the number of visitors. Logs a stable reason only, never an upstream body.
 */
export async function GET(): Promise<Response> {
  // Every answer is read at request time: prerendered, the route would serve the build's draw forever.
  await connection();
  try {
    const result = await fetchDraw();
    if (result.ok) return Response.json(result.snapshot, { headers: { 'Cache-Control': FRESH } });
    console.warn(`[draw] feed refused: ${result.reason}`);
  } catch (error) {
    console.warn(`[draw] feed unreachable: ${error instanceof Error ? error.name : 'unknown'}`);
  }
  return unavailable();
}
