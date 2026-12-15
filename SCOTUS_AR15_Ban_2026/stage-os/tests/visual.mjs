import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from '../../studio_next/node_modules/playwright/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STAGE_ROOT = path.resolve(__dirname, '..');
const STILLS_DIR = process.env.STAGE_STILLS_DIR
  ? path.resolve(process.env.STAGE_STILLS_DIR)
  : path.join(STAGE_ROOT, 'stills');
const BASE_URL = process.env.STAGE_OS_URL ?? 'http://127.0.0.1:5196';

const SCENES = [0, 1, 2, 3, 4, 5];
const PCTS = [10, 25, 45, 60, 80, 95];

// CompactBorder inner strokes reach x=43.4 / 1876.6 and y=31.9 / 1048.1.
// SAFE = [104..1816] x [92..988] (>= 60px clearance on all sides; 2px tolerance for border strokes).
const SAFE_BOUNDS = {left: 102, top: 90, right: 1818, bottom: 990};

fs.mkdirSync(STILLS_DIR, {recursive: true});

async function runAudit(page, scene, pct) {
  return page.evaluate(
    async ({safeBounds, sceneIndex, percent}) => {
      const errors = [];
      const stage = document.querySelector('.stage-os');
      if (!stage) return ['Missing .stage-os root'];
      const stageRect = stage.getBoundingClientRect();

      // 0. No banned BOOT:: text
      if ((stage.textContent ?? '').includes('BOOT::')) {
        errors.push('Found banned BOOT:: badge text');
      }

      // 0b. Layer contract: no text inside [data-layer] and pointer-events: none
      for (const layer of stage.querySelectorAll('[data-layer]')) {
        const kind = layer.getAttribute('data-layer');
        const txt = (layer.textContent ?? '').trim();
        if (txt.length > 0) {
          errors.push(`Layer "${kind}" contains forbidden text: "${txt.slice(0, 32)}"`);
        }
        if (getComputedStyle(layer).pointerEvents !== 'none') {
          errors.push(`Layer "${kind}" must have pointer-events: none`);
        }
      }

      // 0c. Images loaded cleanly
      for (const img of stage.querySelectorAll('img')) {
        const r = img.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && (!img.complete || img.naturalWidth === 0)) {
          errors.push(`Image failed to load: ${img.getAttribute('src')}`);
        }
      }

      function parseRGBA(str) {
        if (!str || str === 'transparent') return [0, 0, 0, 0];
        const m = str.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/);
        if (!m) return [0, 0, 0, 0];
        return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
      }

      function composite(fg, bg) {
        const a = fg[3];
        return [
          fg[0] * a + bg[0] * (1 - a),
          fg[1] * a + bg[1] * (1 - a),
          fg[2] * a + bg[2] * (1 - a),
          1,
        ];
      }

      function relLuminance([r, g, b]) {
        const toLin = (c) => {
          const v = c / 255;
          return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        };
        return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
      }

      function contrastRatio(c1, c2) {
        const l1 = relLuminance(c1);
        const l2 = relLuminance(c2);
        const hi = Math.max(l1, l2);
        const lo = Math.min(l1, l2);
        return (hi + 0.05) / (lo + 0.05);
      }

      function effectiveOpacity(el) {
        let op = 1;
        let cur = el;
        while (cur && cur !== document.body) {
          const style = getComputedStyle(cur);
          if (style.visibility === 'hidden' || style.display === 'none') return 0;
          op *= Number(style.opacity || '1');
          cur = cur.parentElement;
        }
        return op;
      }

      function resolvedBackground(el) {
        const chain = [];
        let cur = el;
        while (cur && cur !== document.documentElement) {
          chain.push(cur);
          if (cur === stage) break;
          cur = cur.parentElement;
        }
        chain.reverse();
        let bg = [11, 24, 38, 1];
        for (const node of chain) {
          const st = getComputedStyle(node);
          const nodeOp = Number(st.opacity || '1');
          const rgba = parseRGBA(st.backgroundColor);
          if (rgba[3] > 0) {
            bg = composite([rgba[0], rgba[1], rgba[2], rgba[3] * nodeOp], bg);
          } else if (st.backgroundImage && st.backgroundImage.includes('linear-gradient')) {
            if (node.classList.contains('glass-window')) {
              const alpha = node.classList.contains('stacked-over') ? 0.98 : 0.9;
              bg = composite([11, 24, 40, alpha * nodeOp], bg);
            }
          }
        }
        return bg;
      }

      function inSafe(r) {
        return (
          r.left >= safeBounds.left &&
          r.top >= safeBounds.top &&
          r.right <= safeBounds.right &&
          r.bottom <= safeBounds.bottom
        );
      }

      function intersectRect(a, b) {
        const left = Math.max(a.left, b.left);
        const top = Math.max(a.top, b.top);
        const right = Math.min(a.right, b.right);
        const bottom = Math.min(a.bottom, b.bottom);
        if (right - left > 1 && bottom - top > 1) {
          return {left, top, right, bottom, width: right - left, height: bottom - top};
        }
        return null;
      }

      // 1. Safe-area check for windows, topbar, source bar
      const boundedSelectors = '.glass-window, .source-slot, .local-source, .workspace-tabs, .case-chip, .status-chip';
      for (const el of stage.querySelectorAll(boundedSelectors)) {
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        if (effectiveOpacity(el) < 0.05) continue;
        if (!inSafe(r)) {
          const label = el.getAttribute('data-window') || el.getAttribute('data-source-id') || el.className;
          errors.push(
            `Element "${label}" outside safe area: [${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}]`,
          );
        }
      }

      // 2. Collect windows in stacking order & verify inter-window stacking contract
      const windows = [...stage.querySelectorAll('[data-window]')]
        .map((el) => ({
          el,
          title: el.getAttribute('data-window') || 'window',
          order: Number(el.getAttribute('data-stack-order') ?? 0),
          active: el.getAttribute('data-window-active') === '1',
          stackedOver: el.getAttribute('data-stacked-over') === '1',
          behind: el.getAttribute('data-window-behind') === '1',
          booting: Boolean(el.closest('[data-booting="1"]')),
          rect: el.getBoundingClientRect(),
          op: effectiveOpacity(el),
        }))
        .filter((w) => w.rect.width > 2 && w.rect.height > 2 && w.op > 0.05)
        .sort((a, b) => a.order - b.order);

      for (let i = 0; i < windows.length; i++) {
        for (let j = i + 1; j < windows.length; j++) {
          const lower = windows[i];
          const upper = windows[j];
          const shared = intersectRect(lower.rect, upper.rect);
          if (!shared) continue;

          // Upper window must isolate and be >= 95% opaque
          const upperSlot = upper.el.closest('.window-slot');
          const iso = getComputedStyle(upper.el).isolation === 'isolate' || (upperSlot && getComputedStyle(upperSlot).isolation === 'isolate');
          if (!iso) {
            errors.push(`Stacked upper window "${upper.title}" is missing isolation: isolate`);
          }
          if (!upper.stackedOver) {
            errors.push(`Stacked upper window "${upper.title}" over "${lower.title}" is missing stacked-over opaque mode`);
          }
          const bgImg = getComputedStyle(upper.el).backgroundImage || '';
          const alphas = [...bgImg.matchAll(/rgba\([^)]*,\s*([\d.]+)\s*\)/g)].map((m) => Number(m[1]));
          if (alphas.length > 0 && Math.min(...alphas) < 0.95) {
            errors.push(`Stacked upper window "${upper.title}" background alpha ${Math.min(...alphas)} < 0.95`);
          }

          // Sample points across the shared area: every point must belong to upper window (once settled)
          if (!upper.booting) {
            const padX = Math.min(8, shared.width * 0.15);
            const padY = Math.min(8, shared.height * 0.15);
            for (let gx = 0; gx < 5; gx++) {
              for (let gy = 0; gy < 5; gy++) {
                const px = shared.left + padX + ((shared.width - padX * 2) * gx) / 4;
                const py = shared.top + padY + ((shared.height - padY * 2) * gy) / 4;
                const hit = document.elementFromPoint(px, py);
                if (!hit || !upper.el.contains(hit)) {
                  const hitLabel = hit ? `${hit.tagName.toLowerCase()}.${hit.className}` : 'null';
                  errors.push(
                    `Shared window area (${Math.round(px)},${Math.round(py)}) between "${lower.title}" and "${upper.title}" hit "${hitLabel}" instead of upper window`,
                  );
                }
              }
            }
          }
        }
      }

      // 3. Per-window pairwise intersection check of EVERY text and image element (and every cell)
      for (const win of windows) {
        // 3a. Non-nested [data-cell] boxes inside the window must never intersect (even when hidden!)
        const cells = [...win.el.querySelectorAll('[data-cell]')].map((el) => ({
          el,
          id: el.getAttribute('data-cell') || 'cell',
          rect: el.getBoundingClientRect(),
        }));
        for (let i = 0; i < cells.length; i++) {
          for (let j = i + 1; j < cells.length; j++) {
            const a = cells[i];
            const b = cells[j];
            if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
            const hit = intersectRect(a.rect, b.rect);
            if (hit) {
              errors.push(
                `Window "${win.title}" cell overlap: "${a.id}" and "${b.id}" (${Math.round(hit.width)}x${Math.round(hit.height)}px)`,
              );
            }
          }
        }

        // 3b. Every pair of visible text & image elements inside the same window must never intersect
        const items = [];
        const walker = document.createTreeWalker(win.el, NodeFilter.SHOW_TEXT);
        let tNode;
        while ((tNode = walker.nextNode())) {
          const text = (tNode.nodeValue ?? '').trim();
          if (!text) continue;
          const parent = tNode.parentElement;
          if (!parent) continue;
          if (parent.closest('[data-layer]')) continue;
          const st = getComputedStyle(parent);
          const fg = parseRGBA(st.color);
          if (fg[3] < 0.05) continue;
          if (effectiveOpacity(parent) < 0.05) continue;
          const range = document.createRange();
          range.selectNodeContents(tNode);
          const rects = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
          const fitBoxOwner = parent.closest('[data-bakeoff="opus/FitBox"]');
          for (const r of rects) {
            items.push({
              kind: 'text',
              el: parent,
              fitBoxOwner,
              label: `text:"${text.slice(0, 24)}"`,
              rect: r,
            });
          }
        }

        const visualEls = win.el.querySelectorAll('img, svg, .waveform');
        for (const vEl of visualEls) {
          if (vEl.closest('[data-layer]')) continue;
          if (vEl.closest('[data-bakeoff="opus/FitBox"]')) continue;
          if (effectiveOpacity(vEl) < 0.05) continue;
          const r = vEl.getBoundingClientRect();
          if (r.width < 2 || r.height < 2) continue;
          items.push({
            kind: 'image',
            el: vEl,
            fitBoxOwner: null,
            label: `${vEl.tagName.toLowerCase()}.${vEl.getAttribute('class') || ''}`,
            rect: r,
          });
        }

        for (let i = 0; i < items.length; i++) {
          for (let j = i + 1; j < items.length; j++) {
            const a = items[i];
            const b = items[j];
            if (a.el === b.el) continue;
            if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
            if (a.fitBoxOwner && a.fitBoxOwner === b.fitBoxOwner) continue;
            const hit = intersectRect(a.rect, b.rect);
            if (hit) {
              errors.push(
                `Window "${win.title}" element overlap: ${a.label} and ${b.label} (${Math.round(hit.width)}x${Math.round(hit.height)}px)`,
              );
            }
          }
        }
      }

      // 4. Scroll overflow check on cells, window titles, and source labels
      const scrollCheckEls = stage.querySelectorAll('.layout-cell, .fit-text, .window-title, [data-shared="SourceLine"] > div');
      for (const el of scrollCheckEls) {
        if (el.querySelector('[data-ruling-paper="1"]')) continue;
        if (el.querySelector('[data-bakeoff="opus/FitBox"]')) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2 || effectiveOpacity(el) < 0.05) continue;
        if (el.scrollWidth > el.clientWidth + 2) {
          const label = el.getAttribute('data-cell') || el.className;
          errors.push(`Horizontal overflow in "${label}": scrollWidth=${el.scrollWidth} > clientWidth=${el.clientWidth}`);
        }
        if (el.scrollHeight > el.clientHeight + 2) {
          const label = el.getAttribute('data-cell') || el.className;
          errors.push(`Vertical overflow in "${label}": scrollHeight=${el.scrollHeight} > clientHeight=${el.clientHeight}`);
        }
      }

      // 5. Inspect every visible text node for clipping, occlusion, safe area, contrast, and >=28px in windows
      const walker = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT);
      const checkedContrastEls = new Set();
      let node;
      while ((node = walker.nextNode())) {
        const text = (node.nodeValue ?? '').trim();
        if (!text) continue;
        const parent = node.parentElement;
        if (!parent) continue;
        const st = getComputedStyle(parent);
        const fgRaw = parseRGBA(st.color);
        if (fgRaw[3] < 0.05) continue;
        const effOp = effectiveOpacity(parent);
        if (effOp < 0.05) continue;

        const ownWinEl = parent.closest('[data-window]');
        const ownWin = ownWinEl ? windows.find((w) => w.el === ownWinEl) : null;
        const isFading = Boolean(parent.closest('[data-fading="1"]') || parent.closest('[data-booting="1"]'));

        // Minimum 28px font size inside windows
        if (ownWin && !parent.closest('[data-bakeoff="opus/FitBox"]')) {
          const px = parseFloat(st.fontSize);
          if (px < 27.5) {
            errors.push(`Text "${text.slice(0, 28)}" in window "${ownWin.title}" has fontSize ${px.toFixed(1)}px < 28px`);
          }
        }

        if (!isFading && effOp < 0.9) {
          errors.push(`Low opacity (${effOp.toFixed(2)}) after fade on text "${text.slice(0, 32)}"`);
        }

        if (!isFading && !checkedContrastEls.has(parent)) {
          checkedContrastEls.add(parent);
          const bg = resolvedBackground(parent);
          const fg = composite([fgRaw[0], fgRaw[1], fgRaw[2], fgRaw[3] * effOp], bg);
          const ratio = contrastRatio(fg, bg);
          if (ratio < 4.5) {
            errors.push(
              `Low contrast (${ratio.toFixed(2)}:1 < 4.5:1) on "${text.slice(0, 32)}" fg=rgb(${fg.slice(0, 3).map(Math.round).join(',')}) bg=rgb(${bg.slice(0, 3).map(Math.round).join(',')})`,
            );
          }
        }

        const range = document.createRange();
        range.selectNodeContents(node);
        const rects = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1);

        // Clipping ancestors
        const clipAncestors = [];
        let anc = parent;
        while (anc && anc !== document.documentElement) {
          const ast = getComputedStyle(anc);
          if (['hidden', 'clip', 'scroll', 'auto'].includes(ast.overflowX) || ['hidden', 'clip', 'scroll', 'auto'].includes(ast.overflowY)) {
            clipAncestors.push({el: anc, rect: anc.getBoundingClientRect()});
          }
          if (anc === stage) break;
          anc = anc.parentElement;
        }

        const cellEl = parent.closest('[data-cell]');
        const cellRect = cellEl ? cellEl.getBoundingClientRect() : null;
        const higherWins = ownWin ? windows.filter((w) => w.order > ownWin.order) : [];

        for (const r of rects) {
          if (!inSafe(r)) {
            errors.push(
              `Text "${text.slice(0, 28)}" outside safe area: [${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}]`,
            );
          }

          if (cellRect && !parent.closest('[data-bakeoff="opus/FitBox"]')) {
            if (
              r.left < cellRect.left - 3 ||
              r.top < cellRect.top - 3 ||
              r.right > cellRect.right + 3 ||
              r.bottom > cellRect.bottom + 3
            ) {
              errors.push(
                `Text "${text.slice(0, 28)}" escapes cell "${cellEl.getAttribute('data-cell')}"`,
              );
            }
          }

          for (const clip of clipAncestors) {
            if (
              r.left < clip.rect.left - 2 ||
              r.top < clip.rect.top - 2 ||
              r.right > clip.rect.right + 2 ||
              r.bottom > clip.rect.bottom + 2
            ) {
              errors.push(
                `Text "${text.slice(0, 28)}" clipped by ancestor <${clip.el.tagName.toLowerCase()}.${clip.el.className}>`,
              );
            }
          }

          // Active window text may NEVER be covered by another window.
          // On Scene 4 (BugPatch), EVERY line of BUG-01 and patch.diff must be readable at the same time.
          if (ownWin && (ownWin.active || sceneIndex === 4)) {
            for (const other of windows) {
              if (other === ownWin) continue;
              if (other.order > ownWin.order && intersectRect(r, other.rect)) {
                errors.push(`Window "${ownWin.title}" text "${text.slice(0, 28)}" covered by "${other.title}"`);
              }
            }
          }

          // elementFromPoint occlusion check
          const cy = r.top + r.height * 0.5;
          const xs = [r.left + r.width * 0.2, r.left + r.width * 0.5, r.left + r.width * 0.8];
          for (const cx of xs) {
            if (cx < stageRect.left || cx > stageRect.right || cy < stageRect.top || cy > stageRect.bottom) continue;
            const hit = document.elementFromPoint(cx, cy);
            if (!hit) continue;
            const sameElement = hit === parent || parent.contains(hit) || hit.contains(parent);
            if (sameElement) continue;

            // If this text belongs to a lower window and the point lies inside a higher window's rect,
            // verify the hit belongs to that higher window (intentional stacking).
            // Scene 4 requires every line of BUG-01 to remain readable alongside patch.diff.
            const coveringUpper = higherWins.find(
              (uw) => cx >= uw.rect.left && cx <= uw.rect.right && cy >= uw.rect.top && cy <= uw.rect.bottom && uw.el.contains(hit),
            );
            if (coveringUpper && ownWin && !ownWin.active && sceneIndex !== 4) continue;

            const hitLabel =
              hit.getAttribute('data-cell') ||
              hit.getAttribute('data-window') ||
              `${hit.tagName.toLowerCase()}.${hit.className}`;
            errors.push(
              `Text "${text.slice(0, 28)}" covered at (${Math.round(cx)},${Math.round(cy)}) by ${hitLabel}`,
            );
            break;
          }
        }
      }

      // 5b. FitBox frame bounds check: drawn border/fill shapes must fit inside owning shell and window
      for (const fitBox of stage.querySelectorAll('[data-bakeoff="opus/FitBox"]')) {
        const shell = fitBox.closest('.fit-headline-shell');
        const win = fitBox.closest('[data-window]');
        const boundEl = shell || win;
        if (!boundEl) continue;
        const bound = boundEl.getBoundingClientRect();
        for (const shape of fitBox.querySelectorAll('rect, path')) {
          const r = shape.getBoundingClientRect();
          if (r.width < 4 || r.height < 4) continue;
          if (r.right > bound.right + 2 || r.left < bound.left - 8 || r.bottom > bound.bottom + 8) {
            errors.push(
              `FitBox graphic overflows container [${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}] vs bound [${Math.round(bound.left)},${Math.round(bound.top)},${Math.round(bound.right)},${Math.round(bound.bottom)}]`,
            );
            break;
          }
        }
      }

      // 5c. Scene 0 VoiceRing size check: speaker rings must be >= 420px
      if (sceneIndex === 0) {
        const rings = [...stage.querySelectorAll('[data-voice-ring="1"] svg')];
        if (rings.length === 0) {
          errors.push('Scene 0 missing VoiceRing svg');
        }
        for (const svg of rings) {
          const r = svg.getBoundingClientRect();
          if (r.width < 418 || r.height < 418) {
            errors.push(`VoiceRing too small: ${Math.round(r.width)}x${Math.round(r.height)}px (< 420px)`);
          }
        }
      }

      // 6. Ruling page line-cut check (scene 1 at rest and after scrolling):
      // Verify the top and bottom edges of the ruling SVG viewBox land strictly between text lines (zero dark ink).
      if (sceneIndex === 1 && (percent <= 60 || percent >= 95)) {
        const rulingSvg = stage.querySelector('.ruling-svg');
        const imgEl = rulingSvg?.querySelector('image');
        if (rulingSvg && imgEl) {
          const vb = (rulingSvg.getAttribute('viewBox') || '').split(/\s+/).map(Number);
          const href = imgEl.getAttribute('href');
          if (vb.length === 4 && href) {
            const [vx, vy, vw, vh] = vb;
            const loaded = await new Promise((resolve) => {
              const im = new Image();
              im.crossOrigin = 'anonymous';
              im.onload = () => resolve(im);
              im.onerror = () => resolve(null);
              im.src = href;
            });
            if (loaded) {
              const c = document.createElement('canvas');
              c.width = Math.round(vw);
              c.height = Math.round(vh);
              const ctx = c.getContext('2d');
              ctx.drawImage(loaded, vx, vy, vw, vh, 0, 0, c.width, c.height);
              const topStrip = ctx.getImageData(0, 0, c.width, 2).data;
              const botStrip = ctx.getImageData(0, c.height - 2, c.width, 2).data;
              const countInk = (data) => {
                let n = 0;
                for (let p = 0; p < data.length; p += 4) {
                  const lum = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
                  if (lum < 180) n++;
                }
                return n;
              };
              const topInk = countInk(topStrip);
              const botInk = countInk(botStrip);
              if (topInk > 2) {
                errors.push(`Ruling page top edge cuts text line (${topInk} dark pixels at y=${Math.round(vy)})`);
              }
              if (botInk > 2) {
                errors.push(`Ruling page bottom edge cuts text line (${botInk} dark pixels at y=${Math.round(vy + vh)})`);
              }
            }
          }
        }
      }

      return [...new Set(errors)];
    },
    {safeBounds: SAFE_BOUNDS, sceneIndex: scene, percent: pct},
  );
}

async function buildHalfContactSheet(browser, pct, outName) {
  const page = await browser.newPage({viewport: {width: 960, height: 810}, deviceScaleFactor: 1});
  const imgs = SCENES.map((s) => {
    const buf = fs.readFileSync(path.join(STILLS_DIR, `s${s}_${pct}.png`));
    return `data:image/png;base64,${buf.toString('base64')}`;
  });
  await page.setContent(`
    <html><body style="margin:0;background:#07111c;display:grid;grid-template-columns:480px 480px;grid-template-rows:270px 270px 270px;">
      ${imgs.map((src) => `<img src="${src}" style="width:480px;height:270px;display:block;" />`).join('')}
    </body></html>
  `);
  await page.screenshot({path: path.join(STILLS_DIR, outName)});
  await page.close();
}

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({viewport: {width: 1920, height: 1080}, deviceScaleFactor: 1});
  const page = await context.newPage();
  page.setDefaultTimeout(60000);
  page.setDefaultNavigationTimeout(60000);

  const consoleErrors = [];
  page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(`console.error: ${msg.text()}`);
  });

  const failures = [];
  let captured = 0;

  for (const scene of SCENES) {
    for (const pct of PCTS) {
      const url = `${BASE_URL}/?still=1&scene=${scene}&pct=${pct / 100}`;
      await page.goto(url, {waitUntil: 'networkidle'});
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(60);

      const filePath = path.join(STILLS_DIR, `s${scene}_${pct}.png`);
      await page.screenshot({path: filePath});
      captured += 1;

      const errs = await runAudit(page, scene, pct);
      if (errs.length > 0) {
        failures.push({scene, pct, url, errs});
      }
    }
  }

  // Verify scene 0 VoiceRing visibly differs between pairs 0.5s apart across 10..95%
  const ringPairChecks = [0.15, 0.45, 0.75];
  for (const pctA of ringPairChecks) {
    const pctB = pctA + 0.5 / 18;
    const captureRing = async (pctVal) => {
      await page.goto(`${BASE_URL}/?still=1&scene=0&pct=${pctVal.toFixed(6)}`, {waitUntil: 'networkidle'});
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(40);
      const ring = page.locator('[data-ring-theme="emmanuel"] svg');
      return ring.screenshot();
    };
    const bufA = await captureRing(pctA);
    const bufB = await captureRing(pctB);
    if (bufA.equals(bufB)) {
      failures.push({
        scene: 0,
        pct: Math.round(pctA * 100),
        url: `${BASE_URL}/?still=1&scene=0&pct=${pctA}`,
        errs: [`Emmanuel VoiceRing pixels identical 0.5s apart at pct=${pctA}`],
      });
    }
  }

  await buildHalfContactSheet(browser, 25, 'sheet_25_half.png');
  await buildHalfContactSheet(browser, 60, 'sheet_60_half.png');
  await buildHalfContactSheet(browser, 95, 'sheet_95_half.png');
  await browser.close();

  if (consoleErrors.length > 0) {
    console.error('Console/page errors detected:\n' + consoleErrors.join('\n'));
  }

  if (failures.length > 0) {
    console.error(`\nVisual audit FAILED on ${failures.length}/${captured} frames:\n`);
    for (const f of failures) {
      console.error(`Scene ${f.scene} @ ${f.pct}% (${f.url}):`);
      for (const e of f.errs) console.error(`  - ${e}`);
    }
    process.exit(1);
  }

  if (consoleErrors.length > 0) process.exit(1);

  console.log(
    `Visual audit PASSED: ${captured} frames captured to stage-os/stills/ (0 intra-window overlap, 0 window-stack bleed, 0 clipping, 0 safe-area, 0 contrast, 0 line-cut failures)`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
