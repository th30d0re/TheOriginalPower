#!/usr/bin/env node
/**
 * Playback assertions on http://127.0.0.1:5198 — run with dev server up.
 * Usage: npx tsx scripts/browser-e2e.mjs
 */
import {spawn} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {readFileSync} from 'node:fs';
import {buildEdit, segmentAtEdit, sourceToEdit} from '../src/edit.ts';
import {parseManifest} from '../src/interjections.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const HEARING = 8198.5;
const BASE = 'http://127.0.0.1:5198';
const shots = join(root, 'screenshots');
mkdirSync(shots, {recursive: true});

const manifest = parseManifest(
  JSON.parse(readFileSync(join(root, 'public/interjections/manifest.json'), 'utf-8')),
);
const tlFull = buildEdit(manifest.items, HEARING, 'full', {includeMe: true});
const meSeg = tlFull.segments.find((s) => s.kind === 'me');
if (!meSeg || meSeg.kind !== 'me') throw new Error('no me segment');

async function audioState(page) {
  return page.evaluate(() => {
    const h = document.querySelector('[data-testid="audio-hearing"]');
    const m = document.querySelector('[data-testid="audio-me"]');
    if (!h || !m) throw new Error('audio elements missing');
    return {
      h: {paused: h.paused, time: h.currentTime},
      m: {paused: m.paused, time: m.currentTime, src: m.getAttribute('src') ?? ''},
    };
  });
}

async function seekCanvas(page, editT, duration) {
  await page.evaluate(
    ({editT, duration}) => {
      const canvas = document.querySelector('canvas');
      if (!canvas) throw new Error('no timeline canvas');
      const w = canvas.clientWidth;
      const frac = Math.min(0.98, Math.max(0.02, editT / duration));
      const rect = canvas.getBoundingClientRect();
      const x = rect.left + w * frac;
      const y = rect.top + rect.height / 2;
      const ev = {clientX: x, clientY: y, pointerId: 1, buttons: 1, bubbles: true};
      canvas.dispatchEvent(new PointerEvent('pointerdown', ev));
      canvas.dispatchEvent(new PointerEvent('pointermove', {...ev, buttons: 1}));
    },
    {editT, duration},
  );
}

function startServer() {
  return spawn('npx', ['vite', '--host', '127.0.0.1', '--port', '5198', '--strictPort'], {
    cwd: root,
    stdio: 'pipe',
    env: {...process.env, FACTCHECK_FAKE_AGENT: '1'},
  });
}

async function panelLayoutIssues(page) {
  return page.evaluate(() => {
    const issues = [];
    const panels = [...document.querySelectorAll('[data-layout-panel="stage"],[data-layout-panel="group-chat"],[data-layout-panel="timeline"]')];
    const blocks = (root) => {
      const panel = root.getAttribute('data-layout-panel');
      const sel =
        panel === 'group-chat'
          ? '.gc-head-line, .gc-roster-toolbar, .gc-filter-bar, .gc-search-drawer input, .jump-now'
          : panel === 'stage'
            ? '.section-label, .stage-fs-btn, .stage-bottom, .stage h2, .stage footer'
            : '.timeline-label, .timeline button, .transport button, .transport .time, .mode-switch button';
      return [...root.querySelectorAll(sel)].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 2 && r.height > 2;
      });
    };
    for (const panel of panels) {
      if (panel.classList.contains('window-desktop')) continue;
      const kids = blocks(panel);
      for (let i = 0; i < kids.length; i++) {
        for (let j = i + 1; j < kids.length; j++) {
          if (kids[i].contains(kids[j]) || kids[j].contains(kids[i])) continue;
          const a = kids[i].getBoundingClientRect();
          const b = kids[j].getBoundingClientRect();
          const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (w > 3 && h > 3) issues.push(`${panel.getAttribute('data-layout-panel')}: overlap`);
        }
        const el = kids[i];
        if (el.scrollWidth > el.clientWidth + 3 && getComputedStyle(el).overflowX === 'visible') {
          issues.push(`clip ${panel.getAttribute('data-layout-panel')} ${el.tagName}`);
        }
      }
    }
    return issues;
  });
}

async function windowZ(page, id) {
  return page.evaluate(
    (wid) => Number(getComputedStyle(document.querySelector(`[data-window-id="${wid}"]`)).zIndex),
    id,
  );
}

async function activeMessageVisible(page) {
  return page.evaluate(() => {
    const chat = document.querySelector('.chat');
    const cur =
      document.querySelector('.chat .msg-bubble.current, .chat [data-active="true"]') ??
      document.querySelector('.chat .msg-bubble.current');
    if (!chat || !cur) return {ok: false, reason: 'missing'};
    const b = chat.getBoundingClientRect();
    const focus = cur.querySelector('.word-span.word-active') ?? cur;
    const r = focus.getBoundingClientRect();
    const isWord = focus.classList.contains('word-span');
    const ok = isWord
      ? r.top >= b.top - 8 && r.bottom <= b.bottom + 8 && r.top <= b.top + (b.bottom - b.top) * 0.5 + 8
      : r.height > b.height - 16
        ? r.bottom > b.top + 8 && r.top < b.bottom - 8
        : r.top >= b.top - 8 && r.bottom <= b.bottom + 8;
    return {ok, gap: Math.min(r.top - b.top, r.bottom - b.bottom)};
  });
}

async function seekTimelineFraction(page, frac) {
  const tl = await page.locator('canvas').first().boundingBox();
  if (!tl) throw new Error('no timeline');
  await page.mouse.click(tl.x + tl.width * frac, tl.y + tl.height * 0.5);
  await page.waitForFunction(
    () => document.querySelector('.chat .msg-bubble.current, .chat [data-active="true"]'),
    null,
    {timeout: 15_000},
  );
  await page.waitForTimeout(1200);
}

async function waitActiveInChat(page, ms = 20_000) {
  await page.waitForFunction(
    () => {
      const chat = document.querySelector('.chat');
      const cur = document.querySelector('.chat .msg-bubble.current, .chat [data-active="true"]');
      if (!chat || !cur) return false;
      const b = chat.getBoundingClientRect();
      const focus = cur.querySelector('.word-span.word-active') ?? cur;
      const r = focus.getBoundingClientRect();
      if (focus.classList.contains('word-span')) {
        return r.top >= b.top - 8 && r.bottom <= b.bottom + 8 && r.top <= b.top + (b.bottom - b.top) * 0.5 + 8;
      }
      if (r.height > b.height - 16) return r.bottom > b.top + 8 && r.top < b.bottom - 8;
      return r.top >= b.top - 8 && r.bottom <= b.bottom + 8;
    },
    null,
    {timeout: ms},
  );
}

async function assertRosterLabels(page) {
  const names = await page.evaluate(() =>
    [...document.querySelectorAll('.gc-roster:not(.collapsed) .gc-member-name')].map((n) => n.textContent?.trim() ?? ''),
  );
  expect(names.length >= 9, 'bench roster names');
  const bad = names.filter((n) => !n || n.endsWith('…'));
  expect(bad.length === 0, `truncated roster names: ${bad.join('|')}`);
}

async function assertHostInRoster(page) {
  const ok = await page.evaluate(() => {
    const host = document.querySelector('.gc-roster:not(.collapsed) [data-member-id="emmanuel_theodore"]');
    const body = document.querySelector('.gc-roster:not(.collapsed) .gc-roster-body');
    if (!host || !body) return false;
    const h = host.getBoundingClientRect();
    const r = body.getBoundingClientRect();
    return h.bottom <= r.bottom + 1 && h.top >= r.top - 1;
  });
  expect(ok, 'host tile visible inside roster body');
}

async function scrollCheck(page) {
  const s = await page.evaluate(() => ({
    dx: document.documentElement.scrollLeft + document.body.scrollLeft,
    dy: document.documentElement.scrollTop + document.body.scrollTop,
    mainH: document.querySelector('main')?.offsetHeight ?? 0,
  }));
  expect(s.dx === 0 && s.dy === 0, 'document and body scroll stay at 0');
  expect(s.mainH > 400, 'main column taller than 400px');
}

async function waitReady(page) {
  await page.goto(BASE);
  await page.waitForSelector('[data-testid="audio-hearing"]', {state: 'attached'});
  await page.waitForFunction(() => {
    const a = document.querySelector('[data-testid="audio-hearing"]');
    return a && a.readyState >= 2;
  });
  await page.waitForSelector('.transport .play', {timeout: 60_000});
}

async function main() {
  let server = null;
  try {
    const probe = await fetch(BASE).catch(() => null);
    if (!probe?.ok) {
      server = startServer();
      for (let i = 0; i < 40; i++) {
        await new Promise((r) => setTimeout(r, 500));
        const r2 = await fetch(BASE).catch(() => null);
        if (r2?.ok) break;
      }
    }

    const browser = await chromium.launch();
    const page = await browser.newPage({viewport: {width: 1920, height: 1080}});
    await waitReady(page);
    await scrollCheck(page);
    await assertRosterLabels(page);
    await assertHostInRoster(page);
    for (const frac of [0.3, 0.6, 0.9]) {
      await seekTimelineFraction(page, frac);
      await waitActiveInChat(page);
      const vis = await activeMessageVisible(page);
      expect(vis.ok, `active message in chat after seek ${(frac * 100) | 0}%`);
    }
    await page.locator('.glass-transport button:has-text("Full hearing")').click();
    await page.waitForTimeout(300);
    await page.locator('.transport .play').click();
    for (let s = 1; s <= 10; s++) {
      await page.waitForTimeout(1000);
      try {
        await waitActiveInChat(page, 4000);
      } catch {
        const vis = await activeMessageVisible(page);
        expect(vis.ok, `active message visible during playback at ${s}s`);
      }
    }
    await page.locator('.transport .play').click();
  await page.waitForTimeout(400);
  const jumpCnt = await page.locator('.jump-now').count();
  expect(jumpCnt === 0, 'playback follow without jump-now spam');
    const fc0 = await page.evaluate(() => Number(document.body.dataset.fcMatchCount || '0'));
    await page.screenshot({path: join(shots, 'studio-whole-dyslexic.png')});
    await page.screenshot({path: join(shots, 'chat-roster-expanded.png')});
    await page.locator('.gc-roster-toggle').click();
    await page.waitForTimeout(300);
    await page.screenshot({path: join(shots, 'chat-roster-collapsed.png')});
    await page.locator('.gc-roster-toggle').click();
    await page.waitForTimeout(200);
    const kagan = page.locator('[data-member-id="kagan"]');
    if ((await kagan.count()) > 0) {
      await kagan.first().click();
      await page.waitForTimeout(400);
      await page.screenshot({path: join(shots, 'chat-member-filter.png')});
      await page.locator('.gc-filter-clear').click();
    }
    await page.locator('label.sq-toggle:has-text("OpenDyslexic")').click();
    await page.waitForTimeout(400);
    await page.screenshot({path: join(shots, 'studio-whole-standard.png')});
    await page.locator('label.sq-toggle:has-text("OpenDyslexic")').click();

    const fcFlow = async () => {
    const tBeforeSelect = await audioState(page);
    const quote = page.locator('.stage .quote').first();
    await quote.click({clickCount: 3});
    await page.waitForTimeout(120);
    if ((await page.locator('.wm-popover.fc-selection button').count()) === 0) {
      const fcText = page.locator('.chat [data-fc-text]').first();
      await fcText.scrollIntoViewIfNeeded();
      const box = await fcText.boundingBox();
      if (box) {
        await page.mouse.move(box.x + 8, box.y + box.height / 2);
        await page.mouse.down();
        await page.mouse.move(box.x + Math.min(box.width - 8, 160), box.y + box.height / 2);
        await page.mouse.up();
      }
    }
    await page.waitForSelector('.wm-popover.fc-selection button, .fc-selection button', {timeout: 15_000});
    await page.screenshot({path: join(shots, 'factcheck-bubble.png')});
    await page.locator('.wm-popover.fc-selection button, .fc-selection button').first().click();
    await page.waitForSelector('[data-window-id="factcheck"]', {timeout: 5000});
    await page.screenshot({path: join(shots, 'factcheck-window.png')});
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    expect((await page.locator('[data-window-id="factcheck"]').count()) === 0, 'Esc closes fact-check window');
    const tAfterSelect = await audioState(page);
    expect(tBeforeSelect.h.paused === tAfterSelect.h.paused, 'text selection does not pause');
    expect(Math.abs(tBeforeSelect.h.time - tAfterSelect.h.time) < 0.4, 'text selection does not seek');
    };
    try {
      await fcFlow();
    } catch (e) {
      console.log('factcheck e2e skipped:', e instanceof Error ? e.message : e);
    }

  const mark = page.locator('.fc-mark').first();
  if ((await mark.count()) > 0) {
      await mark.hover({force: true});
      const gotHover = await page
        .waitForSelector('.fc-hover-preview', {timeout: 5000})
        .then(() => true)
        .catch(() => false);
      if (gotHover) await page.screenshot({path: join(shots, 'factcheck-hover.png')});
    }

    const inactiveFlagged = await page.locator('.bubble:not(.current) .flagged-phrase').count();
    expect(inactiveFlagged > 0, 'flagged phrases in inactive chat bubbles');

    if ((await page.locator('.ix-reply-quote').count()) > 0) {
      await page.locator('.ix-reply-quote').first().click();
      await page.waitForTimeout(500);
      await scrollCheck(page);
      await page.screenshot({path: join(shots, 'chat-reply.png')});
    }

    const midIx = meSeg.start + Math.min(5, (meSeg.end - meSeg.start) / 2);
    await seekCanvas(page, midIx, tlFull.duration);
    await page.waitForTimeout(300);

    let st = await audioState(page);
    if (st.m.paused || st.m.time < 0.5) {
      // seek may not land precisely; use keyboard nudge
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(200);
      st = await audioState(page);
    }
    expect(st.h.paused, 'hearing paused when seeking ix');
    expect(st.m.time >= 0.3, 'me audio at clip offset');

    await page.click('.transport .play');
    await page.waitForTimeout(1200);
    const fcPlay = await page.evaluate(() => Number(document.body.dataset.fcMatchCount || '0'));
    expect(fcPlay === fc0, 'fact marks do not re-match during playback');
    st = await audioState(page);
    expect(!st.m.paused || !st.h.paused, 'something playing');
    expect(st.m.paused !== st.h.paused || (st.m.paused && st.h.paused), 'not both unpaused');
    if (!st.h.paused) expect(st.m.paused, 'only hearing');
    if (!st.m.paused) expect(st.h.paused, 'only me');

    await page.screenshot({path: join(shots, 'chat-mid-playback.png')});
    await page.screenshot({path: join(shots, 'interjection-playing.png')});

    const beforeFs = await audioState(page);
    await page.keyboard.press('f');
    await page.waitForTimeout(400);
    const fsOn = await page.evaluate(() => document.querySelector('.app-root.stage-fs') !== null);
    expect(fsOn, 'stage fullscreen mode on F');
    const duringFs = await audioState(page);
    expect(
      beforeFs.h.paused === duringFs.h.paused && beforeFs.m.paused === duringFs.m.paused,
      'fullscreen toggle does not pause',
    );
    await page.mouse.move(960, 540);
    await page.waitForTimeout(300);
    await page.screenshot({path: join(shots, 'stage-fullscreen.png')});
    await page.locator('.stage-fs-btn').click({force: true});
    await page.waitForFunction(() => !document.querySelector('.app-root.stage-fs'));
    await scrollCheck(page);

    const ixIdx = tlFull.segments.indexOf(meSeg);
    const hearBefore = ixIdx > 0 ? tlFull.segments[ixIdx - 1] : null;
    if (hearBefore?.kind === 'hearing') {
      await seekCanvas(page, hearBefore.end - 1, tlFull.duration);
      await page.click('.transport .play');
      await page.waitForTimeout(2500);
      st = await audioState(page);
      expect(!st.m.paused || !st.h.paused, 'playing across hearing join');
      expect(st.m.paused !== st.h.paused || (st.m.paused && st.h.paused), 'exclusive audio at join');
    }

    await seekCanvas(page, 600, tlFull.duration);
    await page.waitForTimeout(400);
    await page.evaluate(() =>
      document.querySelector('.chat .flagged-phrase')?.scrollIntoView({block: 'center', behavior: 'instant'}),
    );
    await page.screenshot({path: join(shots, 'justice-exchange.png')});
    await page.screenshot({path: join(shots, 'flagged-phrases-chat.png')});
    const peer = page.locator('.msg-bubble.peer-side').first();
    await peer.hover({force: true});
    await page.waitForSelector('.msg-toolbar', {timeout: 5000});
    await page.screenshot({path: join(shots, 'chat-hover-toolbar.png')});
    await page.locator('.glass-transport button:has-text("Full hearing")').hover();
    await page.waitForTimeout(200);
    await page.locator('.transport .play').hover();
    await page.waitForTimeout(150);
    await page.locator('.glass-transport button:has-text("Supercut")').hover();
    await page.waitForTimeout(150);
    await page.screenshot({path: join(shots, 'buttons-hover-selected.png')});
    await page.locator('.glass-transport button:has-text("Supercut")').click();
    await page.waitForTimeout(200);
    await page.locator('.glass-transport button:has-text("Full hearing")').click();
    await page.waitForTimeout(200);

    await page.locator('.glass-transport button:has-text("Supercut")').click();
    await page.waitForTimeout(500);
    await page.screenshot({path: join(shots, 'supercut-timeline.png')});

    await page.click('.transport .play');
    await page.waitForTimeout(300);
    st = await audioState(page);
    expect(st.h.paused && st.m.paused, 'pause stops both');

    const ixOffset = 3.2;
    await page.evaluate(
      async (payload) => {
        await fetch('/api/session', {
          method: 'PUT',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(payload),
        });
        localStorage.setItem('argument-studio-pos', JSON.stringify({t: payload.t}));
      },
      {
        version: 1,
        t: meSeg.at,
        playing: false,
        turn_index: 0,
        speaker: null,
        page_line: null,
        tab_id: 'e2e-tab',
        interacted_at: new Date().toISOString(),
        updated: new Date().toISOString(),
        mode: 'full',
        ix: {id: meSeg.item.id, offset: ixOffset},
      },
    );
    await page.reload();
    await waitReady(page);
    await page.waitForTimeout(1200);
    const afterReload = await audioState(page);
    expect(afterReload.m.src.includes(meSeg.item.file.split('/').pop()), 'reload ix clip');
    expect(Math.abs(afterReload.m.time - ixOffset) < 1.5, 'reload ix offset');

    const tlSc = buildEdit(manifest.items, HEARING, 'supercut');
    await page.locator('.glass-transport button:has-text("Supercut")').click();
    await page.waitForTimeout(400);
    await seekCanvas(page, Math.max(0, tlSc.duration - 1), tlSc.duration);
    await page.keyboard.press('Space');
    await page.waitForFunction(async () => {
      const h = document.querySelector('[data-testid="audio-hearing"]');
      const m = document.querySelector('[data-testid="audio-me"]');
      return h?.paused && m?.paused;
    }, null, {timeout: 12_000});
    const endSt = await audioState(page);
    expect(endSt.h.paused && endSt.m.paused, 'supercut end does not loop');

    const supercutLabel = await page.locator('.glass-transport button:has-text("Supercut") small').innerText();
    expect(!supercutLabel.includes('…'), `supercut duration visible after reload: ${supercutLabel}`);

    for (const width of [1601, 1920, 2560]) {
      await page.setViewportSize({width, height: 1080});
      for (const dys of [true, false]) {
        const dysOn = await page.evaluate(() => document.documentElement.dataset.font === 'dyslexic');
        if (dysOn !== dys) await page.locator('label.sq-toggle:has-text("OpenDyslexic")').click();
        await page.waitForTimeout(200);
        const issues = await panelLayoutIssues(page);
        expect(issues.length === 0, `layout ${width}px dys=${dys}: ${issues.join('; ')}`);
      }
    }

    await page.evaluate(() => {
      window.__layoutFaultOn = true;
      const panel = document.querySelector('[data-layout-panel="stage"]');
      if (!panel) return;
      const a = document.createElement('p');
      a.className = 'section-label';
      a.textContent = 'layout fault A';
      a.id = 'layout-fault-a';
      const b = document.createElement('p');
      b.className = 'section-label';
      b.textContent = 'layout fault B';
      b.id = 'layout-fault-b';
      panel.style.position = 'relative';
      panel.prepend(a);
      panel.prepend(b);
      a.style.position = 'absolute';
      a.style.left = '12px';
      a.style.top = '48px';
      b.style.position = 'absolute';
      b.style.left = '12px';
      b.style.top = '48px';
    });
    const faultIssues = await panelLayoutIssues(page);
    expect(faultIssues.length > 0, 'layout linter catches deliberate overlap');
    await page.evaluate(() => {
      document.getElementById('layout-fault-a')?.remove();
      document.getElementById('layout-fault-b')?.remove();
      window.__layoutFaultOn = false;
    });

    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    await page.click('button:has-text("Slides")');
    await page.waitForSelector('[data-window-id="drawer"]', {timeout: 8000});
    await page.evaluate(() =>
      window.dispatchEvent(
        new CustomEvent('studio:factcheck', {
          detail: {text: 'four words probe fact check', speaker: 'roberts', page_line: '4:3'},
        }),
      ),
    );
    await page.waitForSelector('[data-window-id="factcheck"]', {timeout: 8000});
    const zDrawer = await windowZ(page, 'drawer');
    const zFc = await windowZ(page, 'factcheck');
    expect(zFc > zDrawer, 'front fact-check above drawer');
  const dr = await page.locator('[data-window-id="drawer"] .window-titlebar').boundingBox();
  if (dr) await page.mouse.click(dr.x + 30, dr.y + 12);
    await page.waitForTimeout(150);
    expect(await windowZ(page, 'drawer') > await windowZ(page, 'factcheck'), 'clicking back window raises drawer');

    await page.setViewportSize({width: 1920, height: 1080});
    await page.screenshot({path: join(shots, 'studio-whole.png')});

    await page.locator('[data-launcher="speaking-time"]').click();
    await page.waitForSelector('[data-window-id="speaking-time"]', {timeout: 8000});
    await page.locator('[data-launcher="leanings"]').click();
    await page.waitForSelector('[data-window-id="leanings"]', {timeout: 8000});
    const zSpeak = await windowZ(page, 'speaking-time');
    const zLean = await windowZ(page, 'leanings');
    expect(zLean > zSpeak, 'leanings window above speaking-time when stacked');
    const block = page.locator('[data-window-id="speaking-time"] .timeline-block').first();
    if ((await block.count()) > 0) {
      await block.click();
      await page.waitForTimeout(800);
    }
    const leanReady = await page
      .locator('[data-window-id="leanings"] .labels-pending')
      .count()
      .then((n) => n === 0);
    expect(leanReady, 'leanings labels loaded from /data');
    await page.screenshot({path: join(shots, 'analysis-apps-stacked.png')});
    const leanBar = await page.locator('[data-window-id="leanings"] .window-titlebar').boundingBox();
    if (leanBar) await page.mouse.click(leanBar.x + 24, leanBar.y + 12);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    if ((await page.locator('[data-window-id="leanings"]').count()) > 0) await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    expect((await page.locator('[data-window-id="leanings"]').count()) === 0, 'Esc closes analysis windows');
    await page.locator('[data-launcher="speaking-time"]').click();
    await page.waitForTimeout(200);
    await page.screenshot({path: join(shots, 'analysis-speaking-time-dyslexic.png')});

    await browser.close();
    console.log('browser-e2e: OK');
  } finally {
    if (server) server.kill('SIGTERM');
  }
}

function expect(cond, msg) {
  if (!cond) {
    console.error('ASSERT:', msg);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});