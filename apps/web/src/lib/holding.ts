import { THEME_SCRIPT } from './theme';
import { ZONES_SCRIPT } from './zones';
import { STORAGE_KEY } from './ticket-storage';

/**
 * Set on <html> when this device already holds tickets: the person came back for their results,
 * so the page leads with them and the form to add another waits below the board.
 */
export const HOLDING_ATTRIBUTE = 'data-holding';

/**
 * Runs in <head> before the first paint, beside the theme's script, so the page is laid out for a
 * returning person from its first frame and nothing moves when the tickets are read. A static
 * string (the page stays prerendered). It only asks whether the stored value is a list with
 * something in it; storage that throws or a value that does not parse leaves the page as for a
 * first visit.
 */
export const HOLDING_SCRIPT = `(function(){try{var t=JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)}));if(Array.isArray(t)&&t.length>0)document.documentElement.setAttribute(${JSON.stringify(HOLDING_ATTRIBUTE)},'')}catch(e){}})()`;

/** Everything the layout's <head> runs before the first paint: the theme, the holding mark, the folded zones. */
export const HEAD_SCRIPT = [THEME_SCRIPT, HOLDING_SCRIPT, ZONES_SCRIPT].join(';');
