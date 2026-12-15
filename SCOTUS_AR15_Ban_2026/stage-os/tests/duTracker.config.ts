import {defineConfig, mergeConfig} from 'vite';
import base from '../vite.test.config';

export default mergeConfig(base, defineConfig({build: {ssr: 'tests/duTracker.test.tsx', outDir: '.du-tracker-tests', rollupOptions: {output: {entryFileNames: 'runner.js'}}}}));
