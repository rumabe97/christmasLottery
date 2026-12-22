import { z } from 'zod';

/**
 * The page's big zones a person can fold away, and whether each is open, kept on this device.
 * Pure: the layout's inline script and the zone hook both read their rules from here, so the
 * first paint and every later change agree (as lib/theme does for the theme).
 */

/**
 * Every zone that folds, by the name its <details> carries in data-zone. Zone.module.css lists
 * the ones open by default by hand, in its rules for the head script's mark: a zone added here
 * that starts open is added there too.
 */
const ZONE_IDS = ['prizes', 'board', 'charts', 'form', 'manual'] as const;

export type ZoneId = (typeof ZONE_IDS)[number];

/** Where the choices live on this device. The version moves when the stored shape changes. */
export const ZONES_STORAGE_KEY = 'christmas-lottery:zones:v1';

/**
 * Set on <html> before the first paint: the zones that start folded although the server's HTML
 * has them open, space-separated, so CSS hides their content until React closes them for real.
 * Each zone takes itself off the mark once it is drawn as chosen; after that the native
 * <details> alone says what is open.
 */
export const FOLDED_ATTRIBUTE = 'data-folded';

/**
 * What a first visit sees: everything open but entering prizes by hand, a fallback for when the
 * results are late, whose thirteen fields would otherwise stand at the top of the page.
 */
export const OPEN_BY_DEFAULT: Readonly<Record<ZoneId, boolean>> = {
  prizes: true,
  board: true,
  charts: true,
  form: true,
  manual: false
};

/** What was chosen, zone by zone; a zone never chosen is left out and takes its default. */
export type ZoneChoices = Partial<Record<ZoneId, boolean>>;

// A key that is not a yes or no is no choice, not a broken page: the others still count.
const choice = z.boolean().optional().catch(undefined);
const choicesSchema = z.object({ prizes: choice, board: choice, charts: choice, form: choice, manual: choice });

/** The choices a stored value holds. Validated, never trusted: anything unreadable is none. */
export function parseZones(raw: string | null): ZoneChoices {
  if (raw === null) return {};
  try {
    const parsed = choicesSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return {};
    return Object.fromEntries(Object.entries(parsed.data).filter(([, open]) => open !== undefined));
  } catch {
    return {};
  }
}

export function isOpen(choices: ZoneChoices, id: ZoneId): boolean {
  return choices[id] ?? OPEN_BY_DEFAULT[id];
}

export function withChoice(choices: ZoneChoices, id: ZoneId, open: boolean): ZoneChoices {
  return { ...choices, [id]: open };
}

/** The zones closed by choice where the server's HTML has them open: the only ones CSS must hide. */
export function foldedZones(choices: ZoneChoices): ZoneId[] {
  return ZONE_IDS.filter(id => OPEN_BY_DEFAULT[id] && !isOpen(choices, id));
}

/**
 * The mark once a zone is drawn as chosen and the stylesheet no longer needs to hide it: the
 * other zones still waiting, or null when none is.
 */
export function markWithout(mark: string | null, id: ZoneId): string | null {
  const rest = (mark ?? '').split(' ').filter(part => part !== '' && part !== id);
  return rest.length > 0 ? rest.join(' ') : null;
}

/**
 * Runs in <head> before the first paint, so a zone folded on the last visit is never drawn open
 * first. A static string built from the defaults above (the page stays prerendered). Like
 * parseZones, only a yes or no counts for a zone; anything else, or storage that throws, leaves
 * the server's layout.
 */
export const ZONES_SCRIPT = `(function(){try{var d=${JSON.stringify(OPEN_BY_DEFAULT)};var s=JSON.parse(localStorage.getItem(${JSON.stringify(ZONES_STORAGE_KEY)}));if(typeof s!=='object'||s===null||Array.isArray(s))s={};var f=[];for(var k in d){var o=typeof s[k]==='boolean'?s[k]:d[k];if(d[k]&&!o)f.push(k)}if(f.length)document.documentElement.setAttribute(${JSON.stringify(FOLDED_ATTRIBUTE)},f.join(' '))}catch(e){}})()`;
