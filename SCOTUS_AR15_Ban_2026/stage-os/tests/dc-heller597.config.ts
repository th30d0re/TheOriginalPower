import {defineConfig, mergeConfig} from 'vite';
import base from '../vite.test.config';

export default mergeConfig(base, defineConfig({build: {ssr: 'tests/dc-heller597.test.tsx', outDir: '.dc-heller597-tests', rollupOptions: {output: {entryFileNames: 'runner.js'}}}}));
