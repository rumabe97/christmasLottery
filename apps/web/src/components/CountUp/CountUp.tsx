'use client';

import { useRef } from 'react';
import { formatEuros, formatSignedEuros } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { useCountUp } from '@/lib/use-count-up';
import styles from './CountUp.module.css';

interface CountUpProps {
  /** The amount, in whole cents. */
  cents: number;
  locale: Locale;
  /** A balance: shown with its sign. */
  signed?: boolean;
}

/**
 * An amount that counts up to its value when it appears or changes. Its text is the final amount
 * from the first frame; the climb is painted over it and hidden from assistive technology.
 */
export function CountUp({ cents, locale, signed = false }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  useCountUp(ref, cents, locale, signed);

  return (
    <span ref={ref} className={styles.count} data-count-up>
      <span className={styles.final}>{signed ? formatSignedEuros(cents, locale) : formatEuros(cents, locale)}</span>
    </span>
  );
}
