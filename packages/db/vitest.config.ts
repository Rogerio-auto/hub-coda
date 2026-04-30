import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'db',
    root: '.',
    globals: false,
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'html'],
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts', 'src/index.ts', 'src/types.ts', 'src/schema/**/*.ts'],
      thresholds: {
        statements: 45,
        branches: 55,
        functions: 80,
        lines: 45,
      },
    },
  },
});