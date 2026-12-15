import fs from 'node:fs';
import path from 'node:path';
import {defineConfig, mergeConfig} from 'vite';
import base from '../vite.test.config';

const snapshots = ['src/StageOS.tsx', 'src/scenes.tsx', 'src/UsMap.tsx', 'tests/runner.tsx'];
export default mergeConfig(base, defineConfig({
  plugins: [{
    name: 'pre-edit-baseline', enforce: 'pre',
    load(id) {
      const relative = snapshots.find(file => id === path.resolve(file));
      if (!relative) return null;
      return fs.readFileSync('../script/backups/stage-2026-12-08/' + ('stage-os/' + relative).replaceAll('/', '__') + '.pre_stage', 'utf8');
    },
  }],
  build: {outDir: '.baseline-dec08-tests'},
}));
