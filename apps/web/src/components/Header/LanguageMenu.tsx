import type { Locale } from '@/i18n/locales';
import { LOCALES, nativeName } from '@/i18n/locales';
import { HeaderMenu } from './HeaderMenu';
import styles from './Header.module.css';

interface LanguageMenuProps {
  locale: Locale;
  /** The word for "language" in the page's language. */
  label: string;
}

/** The same page in each language, as plain links: each language in its own name, the current one marked. */
export function LanguageMenu({ locale, label }: LanguageMenuProps) {
  return (
    <nav aria-label={label}>
      <HeaderMenu
        anchor="language"
        trigger={
          <>
            <svg className={styles.icon} viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="10" r="7.5" />
              <path d="M2.5 10h15M10 2.5c2 2.2 3 4.7 3 7.5s-1 5.3-3 7.5c-2-2.2-3-4.7-3-7.5s1-5.3 3-7.5z" />
            </svg>
            <span className="visually-hidden">{label}: </span>
            <span lang={locale} className={styles.triggerLabel}>
              {nativeName(locale)}
            </span>
          </>
        }
      >
        <ul className={styles.options}>
          {LOCALES.map(option => (
            <li key={option}>
              <a
                className={styles.option}
                href={`/${option}`}
                hrefLang={option}
                lang={option}
                aria-current={option === locale ? 'page' : undefined}
              >
                {nativeName(option)}
                {option === locale ? (
                  <svg className={styles.check} viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M4.5 10.5l3.5 3.5 7.5-8" />
                  </svg>
                ) : null}
              </a>
            </li>
          ))}
        </ul>
      </HeaderMenu>
    </nav>
  );
}
