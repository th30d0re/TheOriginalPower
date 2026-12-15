import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  root: resolve(__dirname, 'gallery'),
  server: {
    host: '127.0.0.1',
    port: 5179,
    strictPort: true,
  },
  resolve: {
    alias: {
      'studio-kit': resolve(__dirname, 'src/index.ts'),
    },
  },
});