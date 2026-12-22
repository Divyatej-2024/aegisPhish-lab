import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['src/training/**/*.test.js'],
    clearMocks: true,
    restoreMocks: true,
  },
});
