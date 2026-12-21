import type { MetadataRoute } from 'next';
import { env } from '@/env';
import { LOCALES } from '@/i18n/locales';
import { INDEXABLE_PATHS } from './pages';

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (locale: string, path: string) => new URL(`/${locale}${path === '/' ? '' : path}`, env.NEXT_PUBLIC_SITE_URL).toString();

  return INDEXABLE_PATHS.flatMap(path =>
    LOCALES.map(locale => ({
      url: url(locale, path),
      alternates: { languages: Object.fromEntries(LOCALES.map(other => [other, url(other, path)])) }
    }))
  );
}
