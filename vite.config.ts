import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// `base: './'` lets the built site run from any sub-folder or static host.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 700 },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
