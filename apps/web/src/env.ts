import { z } from 'zod';

// Validated once, when the server boots or builds: a wrong value stops it there rather than
// surfacing as a broken page. Nothing here is a secret.
const schema = z.object({
  /** The public origin, for canonical URLs and the sitemap. */
  NEXT_PUBLIC_SITE_URL: z.url().default('http://localhost:3000'),
  /** Where the draw's results are read from (project 001). A public, unauthenticated feed. */
  DRAW_FEED_URL: z.url().default('https://api-loteria.pabloclementeperez.com/output/')
});

export const env = schema.parse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  DRAW_FEED_URL: process.env.DRAW_FEED_URL
});
