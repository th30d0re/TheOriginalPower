import { describe, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { SlideFrame, renderPayload } from '../src/index';
import { galleryItems } from '../gallery/samples';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'screenshots');

describe('gallery screenshots', () => {
  it('writes PNGs when Playwright is available', async () => {
    let chromium: typeof import('playwright').chromium | undefined;
    try {
      const pw = await import('playwright');
      chromium = pw.chromium;
    } catch {
      console.log('Playwright not importable — skipping gallery screenshots.');
      return;
    }

    mkdirSync(outDir, { recursive: true });

    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

    const fontLink =
      '<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@700&family=IBM+Plex+Mono:wght@400;500;600&family=Source+Serif+4:ital,wght@0,400;1,400&display=swap" rel="stylesheet" />';
    const css = await import('fs/promises').then((fs) =>
      fs.readFile(join(root, 'src/theme.css'), 'utf8'),
    );

    for (const item of galleryItems) {
      const body = renderToStaticMarkup(
        createElement(
          SlideFrame,
          {
            kind: item.payload.kind,
            title: item.label,
            cite: '25-238 oral argument',
            refs: ['SCOTUS'],
            scale: 1,
          },
          renderPayload(item.payload, 1),
        ),
      );
      const html = `<!DOCTYPE html><html><head>${fontLink}<style>${css}</style></head><body style="margin:0;background:#0d1b2a">${body}</body></html>`;
      await page.setContent(html, { waitUntil: 'networkidle' });
      const target = join(outDir, `${item.id}.png`);
      await page.screenshot({ path: target, fullPage: false });
    }

    await browser.close();
  });
});