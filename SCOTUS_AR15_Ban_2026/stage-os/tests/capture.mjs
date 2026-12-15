import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from '../../studio_next/node_modules/playwright/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, '../stills_verify');
const BASE_URL = process.env.STAGE_OS_URL ?? 'http://127.0.0.1:5196';
const scenes = (process.env.STAGE_SCENES ?? '0,4').split(',').map(Number);
const pcts = (process.env.STAGE_PCTS ?? '10,25,45,60,80,95').split(',').map(Number);

fs.mkdirSync(OUT, {recursive: true});
const browser = await chromium.launch();
const context = await browser.newContext({viewport: {width: 1920, height: 1080}, deviceScaleFactor: 1});
const page = await context.newPage();
page.on('pageerror', (err) => console.error('pageerror:', err.message));
for (const scene of scenes) {
  for (const pct of pcts) {
    await page.goto(`${BASE_URL}/?still=1&scene=${scene}&pct=${pct / 100}`, {waitUntil: 'networkidle'});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(60);
    await page.screenshot({path: path.join(OUT, `s${scene}_${pct}.png`)});
  }
}
await browser.close();
console.log('captured', scenes, 'x', pcts, 'to', OUT);
