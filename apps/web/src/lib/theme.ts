/**
 * The theme a person chooses, kept on this device (decision 0007, data-model § ThemeChoice).
 * Pure: the layout's inline script and the theme hook both read their rules from here, so the
 * first paint and every later change agree.
 */

/** Where the choice lives on this device. The version moves when the stored shape changes. */
export const THEME_STORAGE_KEY = 'christmas-lottery:theme:v1';

export const THEME_CHOICES = ['auto', 'light', 'dark', 'christmas'] as const;

export type ThemeChoice = (typeof THEME_CHOICES)[number];

/** What a choice sets on <html>: a forced scheme, a palette, or nothing (the device decides). */
export interface ThemeAttributes {
  'data-scheme'?: 'light' | 'dark';
  'data-theme'?: 'christmas';
}

const ATTRIBUTES: Record<ThemeChoice, ThemeAttributes> = {
  auto: {},
  light: { 'data-scheme': 'light' },
  dark: { 'data-scheme': 'dark' },
  christmas: { 'data-theme': 'christmas' }
};

const ATTRIBUTE_NAMES = ['data-scheme', 'data-theme'] as const;

function isThemeChoice(value: string): value is ThemeChoice {
  return (THEME_CHOICES as readonly string[]).includes(value);
}

/** The choice a stored value holds: anything missing or unreadable is automatic. */
export function parseTheme(raw: string | null): ThemeChoice {
  return raw !== null && isThemeChoice(raw) ? raw : 'auto';
}

export function themeAttributes(choice: ThemeChoice): ThemeAttributes {
  return ATTRIBUTES[choice];
}

/** The part of an element this needs, so a test can hand in a stand-in. */
interface AttributeTarget {
  setAttribute: (name: string, value: string) => void;
  removeAttribute: (name: string) => void;
}

/** Puts a choice on the root element, clearing whatever the previous one set. */
export function applyTheme(root: AttributeTarget, choice: ThemeChoice): void {
  const attributes = themeAttributes(choice);
  for (const name of ATTRIBUTE_NAMES) {
    const value = attributes[name];
    if (value === undefined) root.removeAttribute(name);
    else root.setAttribute(name, value);
  }
}

/**
 * Runs in <head> before the first paint, so a reload in dark paints dark. A static string built
 * from the table above (the page stays prerendered); a value it does not know sets nothing, and
 * storage that throws (private mode, blocked) leaves the device's scheme.
 */
export const THEME_SCRIPT = `(function(){try{var a=${JSON.stringify(ATTRIBUTES)};var c=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(!Object.prototype.hasOwnProperty.call(a,c))return;var r=document.documentElement;for(var k in a[c])r.setAttribute(k,a[c][k])}catch(e){}})()`;
