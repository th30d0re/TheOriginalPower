import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';

const repositoryRoot = path.resolve(import.meta.dirname, '..');
const dataFiles: Record<string, string> = {
  '/data/turns.json': path.join(repositoryRoot, 'studio/public/data/turns.json'),
  '/data/justice_turns.json': path.join(repositoryRoot, 'analysis/leanings/justice_turns.json'),
  '/data/labels_a.json': path.join(repositoryRoot, 'analysis/leanings/labels_a.json'),
  '/data/labels_b.json': path.join(repositoryRoot, 'analysis/leanings/labels_b.json'),
};

function externalData(): Plugin {
  return {
    name: 'argument-studio-external-data',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const file = dataFiles[request.url?.split('?')[0] ?? ''];
        if (!file) return next();
        try {
          await access(file);
          response.setHeader('Content-Type', 'application/json; charset=utf-8');
          response.end(await readFile(file));
        } catch {
          response.statusCode = 404;
          response.end('Data file is not available yet.');
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [externalData()],
  server: { host: '127.0.0.1', port: 5195, strictPort: true },
  preview: { host: '127.0.0.1', port: 5195, strictPort: true },
});
