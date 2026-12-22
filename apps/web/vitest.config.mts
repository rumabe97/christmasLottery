import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    include: ['src/**/*.test.ts'],
    coverage: {
      // What a unit test can reach: the pure modules. The dictionary loader (server-only) and
      // the device-storage hook run only inside Next and a browser: e2e/ covers them.
      include: ['src/i18n/**/*.ts', 'src/lib/**/*.ts'],
      exclude: [
        'src/**/*.test.ts',
        'src/i18n/dictionaries/**',
        'src/i18n/dictionaries.ts',
        'src/lib/use-tickets.ts',
        'src/lib/use-draw.ts',
        'src/lib/use-manual-draw.ts',
        'src/lib/use-theme.ts',
        'src/lib/use-draw-history.ts',
        'src/lib/use-count-up.ts',
        'src/lib/use-holding.ts',
        'src/lib/use-repeat-ticket.ts',
        'src/lib/use-zone.ts',
        // What the head scripts' tests share: a test helper, not a product module.
        'src/lib/test-head.ts',
        'src/lib/draw-source.ts'
      ],
      thresholds: { branches: 90, functions: 90, lines: 90, statements: 90 }
    }
  }
});
