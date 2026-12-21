import Link from 'next/link';
import styles from './page.module.css';

// Reached only for a path no language or page answers to, so it cannot know the reader's
// language: it says so in the default one and offers the way home.
export default function NotFound() {
  return (
    <main id="main" className={styles.page}>
      <h1 className={styles.title}>Página no encontrada</h1>
      <p className={styles.lead}>
        <Link href="/es">Volver al comprobador</Link>
      </p>
    </main>
  );
}
