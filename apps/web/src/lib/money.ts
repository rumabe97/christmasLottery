/**
 * Cents as a person would type them back into a money field, in their language's decimal mark:
 * "4" for 400, "4,50" for 450 — no grouping, no symbol, so parseEuroInput reads it as it was.
 */
export function formatEuroInput(cents: number, locale: string): string {
  return new Intl.NumberFormat(locale, {
    useGrouping: false,
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  }).format(cents / 100);
}

/**
 * Euro cents from what a person typed in a money field: "20", "20,5", "20.50", "1.000,00".
 * Undefined when it is not an amount with at most two decimals. Range rules are the
 * engine's (wagerCentsSchema), not this function's.
 */
export function parseEuroInput(input: string): number | undefined {
  const compact = input.trim().replace(/\s|€/gu, '');
  // The last comma or dot followed by one or two digits is the decimal mark; any other is grouping.
  const match = /^(\d{1,3}(?:[.,]?\d{3})*|\d+)(?:[.,](\d{1,2}))?$/u.exec(compact);
  if (!match) return undefined;

  const euros = Number((match[1] ?? '').replace(/[.,]/gu, ''));
  const cents = Number((match[2] ?? '').padEnd(2, '0'));
  return euros * 100 + cents;
}
