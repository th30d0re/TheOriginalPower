import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

const scriptCastRoot = '/Users/emmanuel/Dev/Tools/scriptCast';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      three: '/Users/emmanuel/Documents/Theory/TheOriginalPower/website/node_modules/three','@scriptcast-stage': `${scriptCastRoot}/video/src/stage/api.ts`},
    dedupe: ['react', 'react-dom'],
  },
  build: {
    ssr: 'tests/runner.tsx',
    outDir: '.test-dist',
    emptyOutDir: true,
    minify: false,
    rollupOptions: {output: {entryFileNames: 'runner.js'}},
  },
});
