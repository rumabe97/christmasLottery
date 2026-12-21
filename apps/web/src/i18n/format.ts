import type { Locale } from './locales';

/** Fills {name} placeholders of a dictionary string. A placeholder with no value stays visible. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/gu, (match, key: string) => (key in values ? String(values[key]) : match));
}

/** Euro cents as the language writes money: "20,00 €" in Spanish, "€20.00" in English. */
export function formatEuros(cents: number, locale: Locale): string {
  return new Intl.NumberFormat(locale, { currency: 'EUR', style: 'currency' }).format(cents / 100);
}
