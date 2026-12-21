import { notFound } from 'next/navigation';
import { TicketBoard } from '@/components/TicketBoard/TicketBoard';
import { getDictionary } from '@/i18n/dictionaries';
import { isLocale } from '@/i18n/locales';
import styles from './page.module.css';

/** The checker: a static shell in every language; the tickets themselves are read on the device. */
export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const text = await getDictionary(lang);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>{text.header.eyebrow}</p>
        <h1 className={styles.title}>{text.header.title}</h1>
        <p className={styles.lead}>{text.header.lead}</p>
      </header>
      <main id="main" tabIndex={-1} className={styles.main}>
        <TicketBoard
          locale={lang}
          text={{
            board: text.board,
            form: text.form,
            ticket: text.ticket,
            draw: text.draw,
            manual: text.manual,
            prize: text.prize,
            totals: text.totals
          }}
        />
      </main>
      <footer className={styles.footer}>
        <p>{text.footer.privacy}</p>
      </footer>
    </div>
  );
}
