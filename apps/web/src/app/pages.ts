/**
 * The public pages, without their language prefix. The sitemap lists them in every language,
 * and scripts/check-static-pages.mjs fails the gate when one stops being prerendered.
 */
export const INDEXABLE_PATHS = ['/'];
