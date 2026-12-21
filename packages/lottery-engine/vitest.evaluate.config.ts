import { defineConfig } from 'vitest/config';

// The evaluator is not a unit test: it replays whole recorded draws, so it has its own run
// (`pnpm evaluate`), outside `test` and its coverage.
export default defineConfig({
  test: {
    include: ['scripts/evaluate.ts'],
    // Its report is the lines it prints.
    silent: false,
    testTimeout: 120_000
  }
});
