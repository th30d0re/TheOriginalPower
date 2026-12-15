import {defineConfig, mergeConfig} from 'vite';
import base from '../vite.test.config';

export default mergeConfig(base, defineConfig({build: {ssr: 'tests/leadCities.test.tsx', outDir: '.lead-cities-tests', rollupOptions: {output: {entryFileNames: 'runner.js'}}}}));
