'use client';

import type { RefObject } from 'react';
import { useLayoutEffect, useRef } from 'react';
import { formatEuros, formatSignedEuros } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';
import { countFrame, shouldCount } from './count-up';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/**
 * Draws an amount climbing to `cents` over the element in `ref` (spec 002, US4): from zero when it
 * first appears, from the amount it showed when it changes.
 *
 * The element's own text is always the final amount — what a screen reader, a live region and a
 * test read, at once. The climb is only drawn: each frame is written to `data-shown`, which the
 * stylesheet paints over the hidden final text while `data-counting` is set (components/CountUp).
 * Under reduced motion nothing is drawn and the final amount shows at once.
 *
 * A layout effect, so the start value is painted over the final one before the browser's first
 * paint of it: with a plain effect the final amount flashed for a frame, then dropped and climbed.
 */
export function useCountUp(ref: RefObject<HTMLElement | null>, cents: number, locale: Locale, signed: boolean): void {
  // The amount on screen now: where the next count starts from, even if the last one was cut short.
  const shown = useRef(0);

  useLayoutEffect(() => {
    const element = ref.current;
    const from = shown.current;
    if (!element || !shouldCount(from, cents, window.matchMedia(REDUCED_MOTION).matches)) {
      shown.current = cents;
      return;
    }
    const format = signed ? formatSignedEuros : formatEuros;
    const start = performance.now();
    element.dataset.shown = format(from, locale);
    element.dataset.counting = '';
    let frame = 0;
    const step = (now: number): void => {
      const { cents: value, done } = countFrame(from, cents, now - start);
      shown.current = value;
      if (done) {
        delete element.dataset.counting;
        return;
      }
      element.dataset.shown = format(value, locale);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(frame);
      delete element.dataset.counting;
    };
  }, [ref, cents, locale, signed]);
}
