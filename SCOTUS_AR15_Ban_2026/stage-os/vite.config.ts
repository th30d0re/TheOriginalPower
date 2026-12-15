import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

const scriptCastRoot = '/Users/emmanuel/Dev/Tools/scriptCast';

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      three: '/Users/emmanuel/Documents/Theory/TheOriginalPower/website/node_modules/three',
      '@scriptcast-stage': `${scriptCastRoot}/video/src/stage/api.ts`,
    },
    dedupe: ['react', 'react-dom'],
  },
  server: {
    port: 5196,
    strictPort: true,
    fs: {allow: [scriptCastRoot, process.cwd()]},
  },
  build: {outDir: 'dist', sourcemap: true},
});
