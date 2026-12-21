import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { LOCALES, negotiateLocale } from '@/i18n/locales';

/** A path with no language in front is sent to the one the browser prefers. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocale = LOCALES.some(locale => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`));
  if (hasLocale) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/${negotiateLocale(request.headers.get('accept-language'))}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Not the framework's files, the API, or anything with an extension (sitemap.xml, icons).
  matcher: ['/((?!_next|api|.*\\..*).*)']
};
