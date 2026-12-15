import {defineConfig, mergeConfig} from 'vite';
import base from './vite.config';

// Builds the visuals into the studio: npm run embed
export default mergeConfig(base, defineConfig({
  build: {
    outDir: '../studio_next/public/stage-os',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {input: 'embed.html'},
  },
}));
