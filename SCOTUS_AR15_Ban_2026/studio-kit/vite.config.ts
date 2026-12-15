import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'StudioKit',
      formats: ['es'],
      fileName: () => 'studio-kit.js',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: {
        assetFileNames: (assetInfo) =>
          assetInfo.name === 'style.css' ? 'theme.css' : assetInfo.name ?? 'asset',
      },
    },
    cssCodeSplit: false,
    emptyOutDir: true,
  },
});