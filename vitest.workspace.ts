import { defineWorkspace } from 'vitest/config';

export default defineWorkspace([
  'packages/shared/vitest.config.ts',
  'packages/db/vitest.config.ts',
  {
    test: {
      name: 'web',
      root: './apps/web',
      globals: false,
      environment: 'node',
      include: ['**/*.test.ts', '**/*.test.tsx'],
      exclude: ['node_modules', '.next'],
    },
  },
  {
    test: {
      name: 'workers',
      root: './apps/workers',
      globals: false,
      environment: 'node',
      include: ['src/**/*.test.ts'],
    },
  },
]);
