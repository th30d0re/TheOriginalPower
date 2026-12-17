import {spawn, type ChildProcess} from 'node:child_process';
import {mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const DEFAULT_FERMION =
  process.env.SCRIPTCAST_FERMION ??
  fileURLToPath(new URL('../../../.venv-fermion/bin/fermion', import.meta.url));

let child: ChildProcess | null = null;
let port = 0;
let ready: Promise<void> | null = null;

async function findFreePort(): Promise<number> {
  const {createServer} = await import('node:net');
  return new Promise((resolve, reject) => {
    const s = createServer();
    s.listen(0, '127.0.0.1', () => {
      const addr = s.address();
      const p = typeof addr === 'object' && addr ? addr.port : 0;
      s.close((err) => (err ? reject(err) : resolve(p)));
    });
  });
}

export async function ensurePhonon(): Promise<{port: number; ready: boolean}> {
  if (ready) {
    await ready;
    return {port, ready: true};
  }
  port = await findFreePort();
  ready = (async () => {
    child = spawn(DEFAULT_FERMION, ['serve', 'phonon-2', '--port', String(port)], {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: process.env,
    });
    // If Phonon stops or cannot start, the next request starts a new one.
    const started = child;
    const reset = () => {
      if (child === started) {
        child = null;
        port = 0;
        ready = null;
      }
    };
    started.on('exit', reset);
    started.on('error', reset);
    started.stdout?.resume();
    started.stderr?.resume();
    const deadline = Date.now() + 120_000;
    while (Date.now() < deadline) {
      if (child !== started) throw new Error('Phonon-2 stopped while loading');
      try {
        const r = await fetch(`http://127.0.0.1:${port}/health`);
        if (r.ok) return;
      } catch {
        /* wait */
      }
      await new Promise((r) => setTimeout(r, 500));
    }
    throw new Error('Phonon-2 health check timed out');
  })();
  await ready;
  return {port, ready: true};
}

export function shutdownPhonon(): void {
  if (child) {
    child.kill('SIGTERM');
    child = null;
    port = 0;
    ready = null;
  }
}

export async function transcribeBlob(
  bytes: Buffer,
  filename: string,
): Promise<string> {
  const {port: p} = await ensurePhonon();
  const dir = join(tmpdir(), `studio-asr-${crypto.randomUUID()}`);
  await mkdir(dir, {recursive: true});
  const inPath = join(dir, filename || 'clip.webm');
  const wavPath = join(dir, 'audio.wav');
  try {
    await writeFile(inPath, bytes);
    const ff = spawn('ffmpeg', ['-y', '-i', inPath, '-ar', '16000', '-ac', '1', wavPath], {
      stdio: 'ignore',
    });
    await new Promise<void>((resolve, reject) => {
      ff.on('error', reject);
      ff.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg ${code}`))));
    });
    const wav = await readFile(wavPath);
    const form = new FormData();
    form.append('file', new Blob([wav], {type: 'audio/wav'}), 'audio.wav');
    form.append('response_format', 'verbose_json');
    const r = await fetch(`http://127.0.0.1:${p}/v1/audio/transcriptions`, {method: 'POST', body: form});
    if (!r.ok) throw new Error(`Phonon ${r.status}`);
    const body = (await r.json()) as {text?: string};
    return (body.text ?? '').trim();
  } finally {
    await rm(dir, {recursive: true, force: true}).catch(() => {});
  }
}

/** Parse one multipart file field from a raw body buffer. */
export function parseMultipartFile(
  body: Buffer,
  contentType: string,
): {filename: string; data: Buffer} | null {
  const m = /boundary=(.+)$/i.exec(contentType);
  if (!m) return null;
  const boundary = `--${m[1].trim()}`;
  const text = body.toString('latin1');
  const parts = text.split(boundary);
  for (const part of parts) {
    if (!part.includes('filename=')) continue;
    const nameMatch = /filename="([^"]+)"/i.exec(part);
    const headerEnd = part.indexOf('\r\n\r\n');
    if (headerEnd < 0) continue;
    const raw = part.slice(headerEnd + 4);
    const end = raw.lastIndexOf('\r\n');
    const data = Buffer.from(end >= 0 ? raw.slice(0, end) : raw, 'latin1');
    return {filename: nameMatch?.[1] ?? 'clip.webm', data};
  }
  return null;
}