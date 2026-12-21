import { defineConfig } from 'vitest/config';

// The prize rules are the product's promise: coverage here is a ratchet that only goes up.
export default defineConfig({
  test: {
    coverage: {
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts', 'src/index.ts'],
      thresholds: { branches: 95, functions: 95, lines: 95, statements: 95 }
    }
  }
});
