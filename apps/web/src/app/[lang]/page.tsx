import { notFound } from 'next/navigation';
import { LanguageMenu } from '@/components/Header/LanguageMenu';
import { ThemeMenu } from '@/components/Header/ThemeMenu';
import { TicketBoard } from '@/components/TicketBoard/TicketBoard';
import { TicketForm } from '@/components/TicketForm/TicketForm';
import { getDictionary } from '@/i18n/dictionaries';
import { isLocale } from '@/i18n/locales';
import styles from './page.module.css';

/**
 * The checker: a static shell in every language; the tickets themselves are read on the device.
 * The hero leads with the page's one primary action, adding a number, beside what the page is for;
 * a device that already holds tickets gets its results first and the form under them.
 */
export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const text = await getDictionary(lang);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.menus}>
          <LanguageMenu locale={lang} label={text.header.language} />
          <ThemeMenu label={text.header.theme} text={text.theme} />
        </div>
      </header>
      <main id="main" tabIndex={-1} className={styles.main}>
        <div className={styles.hero}>
          <div className={styles.intro}>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowText}>{text.header.eyebrow}</span>
            </p>
            <h1 className={styles.title}>{text.header.title}</h1>
            <p className={styles.lead}>{text.header.lead}</p>
          </div>
          {/* Folded away from the first paint on a device that holds tickets (data-holding): there the
              form stands under the board, and this one renders nothing once hydrated. */}
          <div className={styles.heroForm}>
            <TicketForm where="hero" locale={lang} text={text.form} ticketLabels={text.ticket} />
          </div>
        </div>
        <TicketBoard
          locale={lang}
          text={{
            board: text.board,
            form: text.form,
            ticket: text.ticket,
            draw: text.draw,
            manual: text.manual,
            prize: text.prize,
            prizes: text.prizes,
            balance: text.balance,
            charts: text.charts
          }}
        />
      </main>
      <footer className={styles.footer}>
        <p>
          {text.footer.privacy} {text.footer.device}
        </p>
      </footer>
    </div>
  );
}
