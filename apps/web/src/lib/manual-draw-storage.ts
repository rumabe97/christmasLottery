import { manualDrawSchema } from '@christmas-lottery/lottery-engine';
import type { ManualDraw } from '@christmas-lottery/lottery-engine';

/** Where the prizes typed by hand live on this device. The version moves when the stored shape changes. */
export const MANUAL_STORAGE_KEY = 'christmas-lottery:manual-draw:v1';

/**
 * The hand entry a stored value holds. Validated, never trusted: a value that is unreadable,
 * of an older shape or with a number twice is no entry, not a broken screen.
 */
export function parseManualDraw(raw: string | null): ManualDraw | null {
  if (raw === null) return null;

  try {
    const parsed = manualDrawSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function serializeManualDraw(manual: ManualDraw): string {
  return JSON.stringify(manual);
}
