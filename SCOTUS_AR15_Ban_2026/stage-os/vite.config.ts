import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

// scriptCast lives outside this repo. Set SCRIPTCAST_ROOT if it is not at ~/Dev/Tools/scriptCast.
const scriptCastRoot = process.env.SCRIPTCAST_ROOT ?? join(homedir(), 'Dev/Tools/scriptCast');
const three = fileURLToPath(new URL('../../website/node_modules/three', import.meta.url));

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      three,
      '@scriptcast-stage': `${scriptCastRoot}/video/src/stage/api.ts`,
      '@scriptcast-kit': `${scriptCastRoot}/video/src/stage/kit`,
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
