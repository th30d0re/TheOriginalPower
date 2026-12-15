import {defineConfig, mergeConfig} from 'vite';
import base from './vite.test.config';

// Builds the sound cue script: npm run cues
export default mergeConfig(base, defineConfig({build: {ssr: 'scripts/cues.tsx', outDir: '.cues-dist', rollupOptions: {output: {entryFileNames: 'cues.js'}}}}));
