import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { notFound } from 'next/navigation';
import { env } from '@/env';
import { getDictionary } from '@/i18n/dictionaries';
import { LOCALES, isLocale } from '@/i18n/locales';
import { HEAD_SCRIPT } from '@/lib/holding';
import '@/styles/colors.css';
import '@/styles/variables.css';
import '@/styles/base.css';
import '@/styles/app.css';
import '@/styles/themes.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export function generateStaticParams() {
  return LOCALES.map(lang => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { meta } = await getDictionary(lang);

  return {
    metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: `/${lang}`,
      languages: { ...Object.fromEntries(LOCALES.map(locale => [locale, `/${locale}`])), 'x-default': '/es' }
    },
    openGraph: { title: meta.title, description: meta.description, locale: lang, type: 'website' }
  };
}

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { skipLink } = await getDictionary(lang);

  return (
    // The head script sets data-scheme, data-theme and data-holding before React hydrates (decision
    // 0007): the DOM is right and the server's HTML is not, so React is told to keep the DOM's attributes.
    <html lang={lang} className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        {/* Static strings: they read only this device's storage, so every page stays prerendered. */}
        <script dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          {skipLink}
        </a>
        {children}
      </body>
    </html>
  );
}
