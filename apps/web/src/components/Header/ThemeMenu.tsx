'use client';

import { useId } from 'react';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { THEME_CHOICES } from '@/lib/theme';
import { useTheme } from '@/lib/use-theme';
import { HeaderMenu } from './HeaderMenu';
import styles from './Header.module.css';

interface ThemeMenuProps {
  /** The word for "theme" in the page's language. */
  label: string;
  text: Dictionary['theme'];
}

/** Automatic, light, dark or Christmas, as a radio group; the choice is kept on this device. */
export function ThemeMenu({ label, text }: ThemeMenuProps) {
  const { theme, choose } = useTheme();
  const name = useId();

  return (
    <HeaderMenu
      anchor="theme"
      trigger={
        <>
          <svg className={styles.icon} viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="10" r="7.5" />
            <path className={styles.iconFill} d="M10 2.5a7.5 7.5 0 0 1 0 15z" />
          </svg>
          <span className={styles.triggerLabel}>{label}</span>
          {/* The language button says its language; this one says its theme, to a screen reader too. */}
          <span className="visually-hidden">: {text[theme]}</span>
        </>
      }
    >
      <fieldset className={styles.choices}>
        <legend className="visually-hidden">{label}</legend>
        {THEME_CHOICES.map(choice => (
          <label key={choice} className={styles.option}>
            <input
              type="radio"
              className={styles.radio}
              name={name}
              value={choice}
              checked={theme === choice}
              onChange={() => {
                choose(choice);
              }}
            />
            {text[choice]}
          </label>
        ))}
      </fieldset>
    </HeaderMenu>
  );
}
