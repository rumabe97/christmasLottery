import type { Dictionary } from '@/i18n/dictionaries/es';
import type { Locale } from '@/i18n/locales';
import { CountUp } from '../CountUp/CountUp';
import styles from './Balance.module.css';

interface BalanceResultProps {
  label: string;
  /** Won minus played, in whole cents: negative is a loss. */
  cents: number;
  locale: Locale;
  text: Pick<Dictionary['balance'], 'gain' | 'loss' | 'even'>;
}

type Tone = 'gain' | 'loss' | 'even';

const toneOf = (cents: number): Tone => (cents > 0 ? 'gain' : cents < 0 ? 'loss' : 'even');

// The glyph beside the word, so a gain and a loss differ in shape and in words, not only in colour.
const GLYPHS: Record<Tone, string> = {
  gain: 'M10 15V5M5.5 9.5L10 5l4.5 4.5',
  loss: 'M10 5v10M5.5 10.5L10 15l4.5-4.5',
  even: 'M5 8h10M5 12h10'
};

/** One balance, before or after tax: its signed amount and, in words, whether it is a gain or a loss. */
export function BalanceResult({ label, cents, locale, text }: BalanceResultProps) {
  const tone = toneOf(cents);

  return (
    <div className={styles.result} data-tone={tone}>
      <dt className={styles.resultLabel}>{label}</dt>
      <dd className={styles.amount}>
        <CountUp cents={cents} locale={locale} signed />
      </dd>
      <dd className={styles.verdict}>
        <svg className={styles.glyph} viewBox="0 0 20 20" aria-hidden="true">
          <path d={GLYPHS[tone]} />
        </svg>
        {text[tone]}
      </dd>
    </div>
  );
}
