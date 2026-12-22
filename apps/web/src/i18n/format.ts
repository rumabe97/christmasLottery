import type { Locale } from './locales';

/** A dictionary entry that counts: one form for one, another for the rest (research § 5). */
export interface PluralForms {
  one: string;
  other: string;
}

/** The draw is held, and its times are given, in Madrid. */
const DRAW_TIME_ZONE = 'Europe/Madrid';

/** Fills {name} placeholders of a dictionary string. A placeholder with no value stays visible. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/gu, (match, key: string) => (key in values ? String(values[key]) : match));
}

/** The form the language uses for this count, filled with {count} and any other value. */
export function plural(forms: PluralForms, count: number, locale: Locale, values: Record<string, string | number> = {}): string {
  const form = new Intl.PluralRules(locale).select(count) === 'one' ? forms.one : forms.other;
  return fill(form, { ...values, count: new Intl.NumberFormat(locale).format(count) });
}

/** Euro cents as the language writes money: "20,00 €" in Spanish, "€20.00" in English. */
export function formatEuros(cents: number, locale: Locale): string {
  return new Intl.NumberFormat(locale, { currency: 'EUR', style: 'currency' }).format(cents / 100);
}

/** A balance in cents with its sign: "+399.980,00 €", "-20,00 €", and zero with none. */
export function formatSignedEuros(cents: number, locale: Locale): string {
  return new Intl.NumberFormat(locale, { currency: 'EUR', signDisplay: 'exceptZero', style: 'currency' }).format(cents / 100);
}

/** A share as the language writes a percentage: 0.5 is "50 %" in Spanish, "50%" in English. */
export function formatPercent(share: number, locale: Locale): string {
  // A decimal helps under 100 %; above it, "888.888,9 %" is only noise.
  return new Intl.NumberFormat(locale, { maximumFractionDigits: share >= 1 ? 0 : 1, style: 'percent' }).format(share);
}

/** A moment's date as the language writes it, in Madrid: "22 de diciembre". */
export function formatDrawDate(iso: string, locale: Locale): string {
  const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: DRAW_TIME_ZONE }).format(new Date(iso));
  // ICU writes the Basque day as "22(a)", leaving the suffix to the reader; Basque writes "22a".
  return locale === 'eu' ? date.replace('(a)', 'a') : date;
}

/** A moment's time of day to the second, in Madrid: "11:18:05", for points that fall in one minute. */
export function formatDrawClock(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: DRAW_TIME_ZONE }).format(
    new Date(iso)
  );
}

/** A moment's time of day, in Madrid: "09:00". */
export function formatDrawTime(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', timeZone: DRAW_TIME_ZONE }).format(new Date(iso));
}
