import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from '../../studio_next/node_modules/playwright/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STAGE_ROOT = path.resolve(__dirname, '..');
const STILLS_DIR = path.join(STAGE_ROOT, 'stills');
const FRAMES_DIR = path.join(STILLS_DIR, '.ring_frames');
const OUT_MP4 = path.join(STILLS_DIR, 'ring_test.mp4');
const STRIP_PNG = path.join(STILLS_DIR, 'ring_strip_half.png');
const BASE_URL = process.env.STAGE_OS_URL ?? 'http://127.0.0.1:5196';

const FPS = 60;
const DURATION_S = 6;
const TOTAL_FRAMES = FPS * DURATION_S; // 360 frames = 6.0s at 60fps

fs.rmSync(FRAMES_DIR, {recursive: true, force: true});
fs.mkdirSync(FRAMES_DIR, {recursive: true});

const browser = await chromium.launch();
const context = await browser.newContext({viewport: {width: 1920, height: 1080}, deviceScaleFactor: 1});
const page = await context.newPage();
page.setDefaultTimeout(60000);
page.setDefaultNavigationTimeout(60000);

const pageErrors = [];
page.on('pageerror', (err) => pageErrors.push(err.message));

try {
  await page.goto(`${BASE_URL}/?still=1&scene=0&pct=0`, {waitUntil: 'networkidle'});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(80);

  for (let i = 0; i < TOTAL_FRAMES; i++) {
    const ms = (i / FPS) * 1000;
    await page.evaluate(
      (t) =>
        new Promise((resolve) => {
          window.__setStillMs?.(t);
          requestAnimationFrame(() => requestAnimationFrame(resolve));
        }),
      ms,
    );
    const framePath = path.join(FRAMES_DIR, `frame_${String(i).padStart(4, '0')}.png`);
    await page.screenshot({path: framePath});
  }

  // Build a 3x2 half-size visual inspection strip across the 6s timeline:
  // 0.4s (Prelogar live), 1.1s (Prelogar pausing), 1.8s (Emmanuel woken),
  // 2.8s, 3.8s, 4.8s (Emmanuel speaking across distinct beats)
  const stripSecs = [0.4, 1.1, 1.8, 2.8, 3.8, 4.8];
  const stripImgs = stripSecs.map((sec) => {
    const idx = Math.min(TOTAL_FRAMES - 1, Math.round(sec * FPS));
    const buf = fs.readFileSync(path.join(FRAMES_DIR, `frame_${String(idx).padStart(4, '0')}.png`));
    return {sec, src: `data:image/png;base64,${buf.toString('base64')}`};
  });

  const stripPage = await browser.newPage({viewport: {width: 1440, height: 540}, deviceScaleFactor: 1});
  await stripPage.setContent(`
    <html><body style="margin:0;background:#07111c;display:grid;grid-template-columns:480px 480px 480px;grid-template-rows:270px 270px;">
      ${stripImgs
        .map(
          (item) =>
            `<div style="position:relative;width:480px;height:270px;"><img src="${item.src}" style="width:480px;height:270px;display:block;" /><div style="position:absolute;left:8px;top:6px;background:rgba(7,17,28,0.85);color:#f2ba54;font:600 14px monospace;padding:2px 6px;border-radius:4px;">t=${item.sec.toFixed(1)}s</div></div>`,
        )
        .join('')}
    </body></html>
  `);
  await stripPage.screenshot({path: STRIP_PNG});
  await stripPage.close();
} finally {
  await browser.close();
}

if (pageErrors.length > 0) {
  throw new Error(`Page errors during ring render: ${pageErrors.join('; ')}`);
}

execFileSync(
  'ffmpeg',
  [
    '-y',
    '-framerate',
    String(FPS),
    '-i',
    path.join(FRAMES_DIR, 'frame_%04d.png'),
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-crf',
    '18',
    '-movflags',
    '+faststart',
    OUT_MP4,
  ],
  {stdio: 'inherit'},
);

fs.rmSync(FRAMES_DIR, {recursive: true, force: true});

const stat = fs.statSync(OUT_MP4);
console.log(`Rendered ${TOTAL_FRAMES} frames (${DURATION_S}s @ ${FPS}fps) -> ${OUT_MP4} (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
