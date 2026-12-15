import {access, copyFile, mkdir, readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import type {Connect, Plugin} from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const leaningsDir = path.join(root, '..', 'analysis', 'leanings');

const FILES: Record<string, string> = {
  '/data/justice_turns.json': 'justice_turns.json',
  '/data/labels_a.json': 'labels_a.json',
  '/data/labels_b.json': 'labels_b.json',
};

function mount(stack: Connect.Server) {
  stack.use(async (req, res, next) => {
    const url = req.url?.split('?')[0] ?? '';
    const name = FILES[url];
    if (!name) return next();
    const file = path.join(leaningsDir, name);
    try {
      await access(file);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(await readFile(file));
    } catch {
      res.statusCode = 404;
      res.end('Data file is not available yet.');
    }
  });
}

export function leaningsData(): Plugin {
  return {
    name: 'leanings-data',
    configureServer(server) {
      mount(server.middlewares);
    },
    configurePreviewServer(server) {
      mount(server.middlewares);
    },
    async closeBundle() {
      const out = path.join(root, 'dist', 'data');
      await mkdir(out, {recursive: true});
      for (const name of Object.values(FILES)) {
        try {
          await copyFile(path.join(leaningsDir, name), path.join(out, name));
        } catch {}
      }
    },
  };
}