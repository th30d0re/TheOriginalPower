import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

// scriptCast lives outside this repo. Set SCRIPTCAST_ROOT if it is not at ~/Dev/Tools/scriptCast.
const scriptCastRoot = process.env.SCRIPTCAST_ROOT ?? join(homedir(), 'Dev/Tools/scriptCast');
const three = fileURLToPath(new URL('../../website/node_modules/three', import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      three,'@scriptcast-stage': `${scriptCastRoot}/video/src/stage/api.ts`,
      '@scriptcast-kit': `${scriptCastRoot}/video/src/stage/kit`},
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
