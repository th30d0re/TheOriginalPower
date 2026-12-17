import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('video/os/wireframes');
const C = {
  bg: '#0d1b2a', raised: '#13263a', parchment: '#e8c99b', brown: '#8a6a45',
  amber: '#e0a33c', orange: '#e08a3c', red: '#e05252', cyan: '#4fc3e8',
  text: '#f1e6d2', muted: '#a8977c', ink: '#1b2635', dim: '#142234',
};
const FONT = 'Inter';
const MONO = 'Menlo';

class Doc {
  constructor(name, menu, bug, dock) {
    this.name = name;
    this.commands = [{command: 'page.setBackground', params: {color: C.bg}}];
    this.next = 2;
    this.root = this.frame(null, name, 1920, 1080, {
      fill: C.bg, layout: 'vertical', gap: 0, padding: 0, clip: true,
    });
    const bar = this.frame(this.root, 'MENU BAR', 1920, 64, {
      fill: C.raised, layout: 'horizontal', gap: 24, padding: [0, 32],
      crossAlign: 'center', stroke: C.brown, strokeBottomWeight: 2,
    });
    this.text(bar, menu, 1060, 40, 28, C.text, 'Bold', FONT, 'none');
    this.text(bar, 'THE CODEBASE UNDER REVIEW', 500, 40, 28, C.muted, 'Bold', FONT, 'none', 'center');
    this.text(bar, bug, 250, 40, 28, C.amber, 'Bold', MONO, 'none', 'right');
    this.workspace = this.frame(this.root, 'CANVAS', 1920, 928, {
      fill: C.bg, layout: 'horizontal', gap: 24, padding: [24, 32], crossAlign: 'center',
    });
    this.dockText = dock;
  }
  add(command, params, creates = false) {
    this.commands.push({command, params});
    if (creates) return this.next++;
    return null;
  }
  frame(parent, name, width, height, props = {}) {
    return this.add('node.create', {type: 'frame', parent: parent ?? undefined, width, height, name,
      props: {fill: 'none', ...props}}, true);
  }
  rect(parent, name, width, height, fill, stroke = 'none', strokeWeight = 0, props = {}) {
    return this.add('node.create', {type: 'rectangle', parent, width, height, name,
      props: {fill, stroke, strokeWeight, ...props}}, true);
  }
  text(parent, value, width, height, size = 30, fill = C.text, style = 'Regular', family = FONT,
       resize = 'height', align = 'left', props = {}) {
    return this.add('node.create', {type: 'text', parent, width, height, name: value.slice(0, 48), text: value,
      props: {fill, fontFamily: family, fontStyle: style, fontSize: size, lineHeight: '125%',
        textAutoResize: resize, textAlign: align, ...props}}, true);
  }
  image(parent, imagePath, width, height, name, mode = 'crop') {
    return this.add('image.place', {parent, path: path.relative(process.cwd(), path.resolve(imagePath)), width, height, name, mode}, true);
  }
  vector(parent, points, stroke = C.cyan, strokeWeight = 4, name = 'WAVEFORM') {
    return this.add('node.create', {type: 'vector', parent, name, points,
      props: {fill: 'none', stroke, strokeWeight, strokeCap: 'round', strokeJoin: 'round'}}, true);
  }
  window(parent, title, width, height, focus = true, props = {}) {
    const win = this.frame(parent, title, width, height, {
      fill: C.raised, stroke: focus ? C.amber : C.brown, strokeWeight: focus ? 2 : 1,
      cornerRadius: 10, layout: 'vertical', gap: 16, padding: 20, clip: true, ...props,
    });
    this.text(win, title, width - 40, 42, 30, focus ? C.amber : C.muted, 'Bold', MONO, 'none');
    return win;
  }
  row(parent, name, width, height, gap = 20, props = {}) {
    return this.frame(parent, name, width, height, {layout: 'horizontal', gap, fill: 'none', ...props});
  }
  col(parent, name, width, height, gap = 14, props = {}) {
    return this.frame(parent, name, width, height, {layout: 'vertical', gap, fill: 'none', ...props});
  }
  badge(parent, value, width, fill, textFill = C.ink) {
    const box = this.frame(parent, value, width, 50, {fill, layout: 'horizontal', padding: [7, 14],
      crossAlign: 'center', cornerRadius: 6});
    this.text(box, value, width - 28, 36, 28, textFill, 'Bold', MONO, 'none');
    return box;
  }
  finish() {
    const dock = this.frame(this.root, 'DOCK', 1920, 88, {fill: C.raised, layout: 'horizontal',
      padding: [16, 32], mainAlign: 'center', crossAlign: 'center', stroke: C.brown, strokeTopWeight: 2});
    this.text(dock, this.dockText, 1780, 44, 28, C.muted, 'Bold', MONO, 'none', 'center');
    const file = path.join(OUT, `${this.name}.json`);
    fs.writeFileSync(file, JSON.stringify(this.commands, null, 2) + '\n');
  }
}

const MENU = 'KHAYA VERSUS COOK COUNTY  ·  GRANT VERSUS HIGGINS';

function frame01() {
  const d = new Doc('01_hearing_player', MENU, 'BUG-05', 'OFFICIAL AUDIO   ·   BUG-05   ·   FALLACIES.LEAN');
  const w = d.window(d.workspace, 'ORAL ARGUMENT', 1856, 880, true);
  const body = d.row(w, 'HEARING', 1816, 742, 28);
  const people = d.col(body, 'SPEAKERS', 390, 742, 20);
  d.image(people, 'studio/public/speakers/alito.jpg', 390, 276, 'ALITO');
  d.badge(people, 'ALITO', 390, C.parchment);
  d.image(people, 'studio/public/speakers/prelogar.jpg', 390, 276, 'PRELOGAR');
  d.badge(people, 'PRELOGAR', 390, C.cyan);
  const transcript = d.col(body, 'LIVE TRANSCRIPT', 1398, 742, 24);
  d.text(transcript, 'As far as penetrating Kevlar vests, is that also true of ordinary hunting rifles?', 1360, 170, 46, C.parchment, 'Bold');
  d.text(transcript, 'I think that hunting rifles potentially are able to penetrate Kevlar vests,', 1360, 150, 44, C.cyan, 'Bold');
  d.text(transcript, 'but they’re, of course, usually inherently limited with respect to capacity and magazine size.', 1360, 145, 40, C.text, 'Regular');
  d.text(transcript, 'fixed three- to five-round magazine', 1360, 74, 40, C.amber, 'Bold', MONO);
  d.vector(transcript, [[0,58],[55,58],[90,24],[120,90],[150,42],[188,72],[225,12],[260,100],[300,44],[345,58],[395,58],[440,28],[475,88],[520,58],[575,58],[620,18],[660,96],[705,46],[750,58],[820,58],[860,36],[900,76],[945,58],[1000,58],[1045,20],[1090,98],[1130,48],[1180,58],[1260,58],[1360,58]], C.cyan, 5);
  d.finish();
}

function frame02() {
  const d = new Doc('02_tape_frozen_plain', MENU, 'BUG-05', 'OFFICIAL AUDIO   ·   BUG-05   ·   FALLACIES.LEAN');
  const left = d.window(d.workspace, 'ORAL ARGUMENT', 610, 880, false, {opacity: 0.55});
  d.text(left, 'STOP THE TAPE RIGHT THERE.', 570, 88, 40, C.red, 'Bold');
  d.image(left, 'studio/public/speakers/prelogar.jpg', 570, 360, 'PRELOGAR');
  d.text(left, 'hunting rifles potentially are able to penetrate Kevlar vests', 570, 200, 40, C.cyan, 'Bold');
  d.text(left, 'fixed three- to five-round magazines', 570, 130, 38, C.amber, 'Bold', MONO);
  const right = d.window(d.workspace, 'DID YOU HEAR WHAT ELIZABETH PRELOGAR JUST CONCEDED?', 1222, 880, true);
  d.text(right, 'Do ordinary hunting rifles also penetrate Kevlar vests?', 1182, 150, 50, C.parchment, 'Bold');
  const rule = d.row(right, 'TERMS', 1182, 100, 16);
  d.badge(rule, 'Penetrates', 330, C.cyan);
  d.badge(rule, 'HighCap', 300, C.amber);
  d.badge(rule, 'Banned', 300, C.red, C.text);
  d.text(right, 'The stated reason for banning becomes magazine capacity.', 1182, 130, 44, C.text, 'Bold');
  d.text(right, 'The challenged laws ban by model and features, so an AR-15 holding a 5-round magazine is still banned.', 1182, 205, 40, C.text, 'Regular');
  d.badge(right, 'BUG-05', 250, C.amber);
  d.finish();
}

function frame03() {
  const d = new Doc('03_beginner_pseudocode', MENU, 'F1', 'OFFICIAL AUDIO   ·   BUG-05   ·   FALLACIES.LEAN');
  const left = d.window(d.workspace, 'ORAL ARGUMENT', 500, 880, false, {opacity: 0.45});
  d.text(left, 'hunting rifles potentially are able to penetrate Kevlar vests', 460, 210, 40, C.cyan, 'Bold');
  d.text(left, 'fixed three- to five-round magazine', 460, 150, 38, C.amber, 'Bold', MONO);
  d.text(left, 'AR-15 with a 5-round magazine', 460, 145, 38, C.parchment, 'Bold', MONO);
  const code = d.window(d.workspace, 'F1', 1332, 880, true);
  const line = (text, color = C.text, size = 34) => d.text(code, text, 1292, 52, size, color, 'Regular', MONO, 'none');
  line('for (arm of Arms) {', C.text);
  line('  if (Banned(arm)) require(HighCap(arm))', C.red);
  line('}', C.text);
  line('Banned(ar15_5rd) = true', C.red);
  line('HighCap(ar15_5rd) = false', C.amber);
  line('test = fail', C.red, 40);
  line('Penetrates(huntingRifle) = true', C.cyan);
  line('Banned(huntingRifle) = false', C.red);
  line('test = fail', C.red, 40);
  d.text(code, 'reason does not justify the classification', 1292, 80, 38, C.parchment, 'Bold');
  d.finish();
}

function frame04() {
  const d = new Doc('04_exact_lean_verified', MENU, 'F1', 'FALLACIES.LEAN   ·   VERIFIED   ·   PREMISES → CONCLUSION');
  const editor = d.window(d.workspace, 'FALLACIES.LEAN', 1310, 880, true);
  const source = [
    'theorem reason_does_not_cover_ban {Arm : Type}',
    '    (Banned HighCap : Arm → Prop) (ar15_5rd : Arm)',
    '    (hBanned : Banned ar15_5rd)',
    '    (hLow : ¬ HighCap ar15_5rd)',
    '    : ¬ (∀ a, Banned a → HighCap a) :=',
    '  fun h => hLow (h ar15_5rd hBanned)',
    '',
    'theorem penetration_not_the_predicate {Arm : Type}',
    '    (Banned Penetrates : Arm → Prop) (huntingRifle : Arm)',
    '    (hPen : Penetrates huntingRifle)',
    '    (hLegal : ¬ Banned huntingRifle)',
    '    : ¬ (∀ a, Penetrates a → Banned a) :=',
    '  fun h => hLegal (h huntingRifle hPen)',
  ].join('\n');
  const sourceBox = d.frame(editor, 'LEAN SOURCE', 1270, 650, {fill: 'none', clip: true});
  d.text(sourceBox, source, 1270, 650, 28, C.text, 'Regular', MONO, 'none', 'left', {lineHeight: '142%'});
  const terms = d.row(editor, 'PREMISES', 1270, 64, 10);
  d.text(terms, 'PREMISES', 250, 50, 28, C.amber, 'Bold', MONO, 'none');
  d.badge(terms, 'hBanned', 230, C.red, C.text);
  d.badge(terms, 'hLow', 210, C.amber);
  d.badge(terms, 'hPen', 210, C.cyan);
  d.badge(terms, 'hLegal', 230, C.parchment);
  const terminal = d.window(d.workspace, 'VERIFIED', 522, 880, false);
  const command = d.frame(terminal, 'LEAN COMMAND', 482, 210, {fill: 'none', clip: true});
  d.text(command, '$ lake env lean\n  Formal/Fallacies.lean\n$', 482, 210, 30, C.text, 'Regular', MONO, 'none');
  d.rect(terminal, 'EXIT STATUS', 482, 2, C.brown);
  d.text(terminal, 'VERIFIED', 482, 80, 42, C.cyan, 'Bold', MONO);
  d.text(terminal, 'premises → conclusion', 482, 120, 34, C.parchment, 'Bold', MONO);
  d.text(terminal, 'reason does not justify the classification', 482, 180, 34, C.text, 'Regular');
  d.finish();
}

function frame05() {
  const d = new Doc('05_code_review_title', MENU, 'BUG-01', 'OFFICIAL AUDIO   ·   THE CODEBASE UNDER REVIEW   ·   BUG-01 … BUG-10');
  const title = d.window(d.workspace, 'THE CODEBASE UNDER REVIEW', 1856, 880, true);
  d.text(title, 'JUSTICES, WELCOME TO A CODE REVIEW', 1816, 120, 64, C.parchment, 'Bold');
  d.text(title, 'You maintain the code that compiles the Constitution into rules.', 1816, 130, 48, C.text, 'Bold');
  const flow = d.row(title, 'REVIEW', 1816, 210, 18, {crossAlign: 'center'});
  d.badge(flow, 'THE CONSTITUTION', 430, C.parchment);
  d.text(flow, '→', 70, 70, 48, C.amber, 'Bold', MONO, 'none', 'center');
  d.badge(flow, 'YOUR SECOND AMENDMENT OPINIONS', 610, C.cyan);
  d.text(flow, '→', 70, 70, 48, C.amber, 'Bold', MONO, 'none', 'center');
  d.badge(flow, 'RULES', 280, C.orange);
  d.text(title, 'Cook County and Connecticut are running exploits against bugs sitting in your own opinions.', 1816, 170, 44, C.text, 'Regular');
  d.text(title, 'REVIEW YOUR OWN CODE.', 1816, 90, 52, C.red, 'Bold', MONO);
  d.finish();
}

function frame06() {
  const d = new Doc('06_operating_model', MENU, 'BUG-01', 'THE CONSTITUTION   ·   THE CODEBASE   ·   BUG-01 … BUG-10');
  const spec = d.window(d.workspace, 'THE CONSTITUTION', 570, 880, true);
  d.text(spec, 'THE SPECIFICATION', 530, 70, 38, C.parchment, 'Bold', MONO);
  d.text(spec, 'A well regulated Militia, being necessary to the security of a free State, the right of the people to keep and bear Arms, shall not be infringed.', 530, 420, 40, C.text, 'Bold');
  const code = d.window(d.workspace, 'YOUR SECOND AMENDMENT OPINIONS', 600, 880, false);
  d.text(code, 'THE CODEBASE', 560, 70, 38, C.cyan, 'Bold', MONO);
  d.text(code, 'MILLER\nSTAPLES\nHELLER\nMCDONALD\nCAETANO\nBRUEN\nRAHIMI', 560, 510, 38, C.text, 'Bold', MONO, 'none', 'center', {lineHeight: '150%'});
  const exploit = d.window(d.workspace, 'OPEN BUGS', 638, 880, false);
  d.text(exploit, 'COOK COUNTY’S ORDINANCE', 598, 90, 36, C.orange, 'Bold');
  d.text(exploit, 'CONNECTICUT’S STATUTE', 598, 90, 36, C.orange, 'Bold');
  d.text(exploit, 'exploits running against open bugs in that codebase', 598, 180, 40, C.text, 'Bold');
  const bugs = d.col(exploit, 'BUGS', 598, 300, 14);
  d.badge(bugs, 'BUG-01 · P0', 598, C.red, C.text);
  d.badge(bugs, 'BUG-03 · P0', 598, C.red, C.text);
  d.badge(bugs, 'BUG-05 · P1', 598, C.amber);
  d.finish();
}

function frame07() {
  const d = new Doc('07_specification', MENU, 'POWER', 'THE CONSTITUTION   ·   POTIS ESSE   ·   THE RIGHT OF THE PEOPLE');
  const spec = d.window(d.workspace, 'THE CONSTITUTION', 1260, 880, true);
  d.text(spec, 'A well regulated Militia, being necessary to the security of a free State,', 1220, 155, 46, C.muted, 'Bold');
  d.text(spec, 'the right of the people', 1220, 92, 56, C.cyan, 'Bold');
  d.text(spec, 'to keep and bear Arms,', 1220, 86, 50, C.text, 'Bold');
  d.text(spec, 'shall not be infringed.', 1220, 92, 56, C.red, 'Bold');
  d.rect(spec, 'RULE', 1220, 3, C.amber);
  d.text(spec, 'The holder of the right is the people.', 1220, 90, 40, C.cyan, 'Bold');
  d.text(spec, 'The command binds the government.', 1220, 90, 40, C.red, 'Bold');
  const root = d.window(d.workspace, 'POWER', 572, 880, false);
  d.text(root, 'POWER', 532, 70, 46, C.parchment, 'Bold', MONO);
  d.text(root, '↓', 532, 35, 34, C.text, 'Bold', MONO, 'none', 'center');
  d.text(root, 'OLD FRENCH', 532, 55, 36, C.text, 'Bold', MONO, 'none', 'center');
  d.text(root, '↓', 532, 35, 34, C.text, 'Bold', MONO, 'none', 'center');
  d.text(root, 'POSSE', 532, 55, 36, C.text, 'Bold', MONO, 'none', 'center');
  d.text(root, '↓', 532, 35, 34, C.text, 'Bold', MONO, 'none', 'center');
  d.text(root, 'POTIS ESSE', 532, 55, 36, C.text, 'Bold', MONO, 'none', 'center');
  d.text(root, '↓', 532, 35, 34, C.text, 'Bold', MONO, 'none', 'center');
  d.text(root, 'LORD OR MASTER', 532, 55, 36, C.text, 'Bold', MONO, 'none', 'center');
  d.text(root, 'Capacity grew out of mastery.', 532, 115, 38, C.amber, 'Bold');
  d.finish();
}

function frame08() {
  const d = new Doc('08_bug01_codebase', MENU, 'BUG-01 · P0', 'MILLER   ·   STAPLES   ·   BUG-01');
  const miller = d.window(d.workspace, 'MILLER · 307 U.S. 174 · 178', 610, 880, false);
  const mi = d.frame(miller, 'MILLER PAGE', 570, 700, {fill: C.parchment, clip: true});
  d.image(mi, 'video/os/wireframes/assets/miller_178.png', 570, 700, 'MILLER 178', 'fit');
  const staples = d.window(d.workspace, 'STAPLES · 511 U.S. 600 · 603', 610, 880, false);
  const st = d.frame(staples, 'STAPLES PAGE', 570, 700, {fill: C.parchment, clip: true});
  d.image(st, 'video/os/wireframes/assets/staples_603.png', 570, 700, 'STAPLES 603', 'fit');
  const bug = d.window(d.workspace, 'BUG-01 · P0', 588, 880, true);
  d.text(bug, 'military_use returns true and false for the same input', 548, 185, 42, C.red, 'Bold', MONO);
  d.text(bug, 'Military usefulness is the reason a weapon is protected (Miller)', 548, 190, 38, C.text, 'Bold');
  d.text(bug, 'and the reason a weapon may be banned (Heller dicta).', 548, 170, 38, C.text, 'Bold');
  d.text(bug, 'The code never states which branch wins.', 548, 150, 40, C.amber, 'Bold');
  d.finish();
}

function frame09() {
  const d = new Doc('09_heller_627_pushin', MENU, 'BUG-01 · P0', 'HELLER   ·   554 U.S. 570   ·   627');
  const viewer = d.window(d.workspace, 'DISTRICT OF COLUMBIA v. HELLER · 554 U.S. 570 · 627', 1856, 880, true);
  const body = d.row(viewer, 'OPINION VIEWER', 1816, 742, 24);
  const page = d.frame(body, 'HELLER PAGE 627', 1040, 742, {fill: C.parchment, clip: true});
  d.image(page, 'video/os/wireframes/assets/heller_627_crop.png', 1040, 742, 'HELLER 627 CROP', 'fit');
  d.rect(page, 'DANGEROUS AND UNUSUAL HIGHLIGHT', 690, 100, '#e0a33c55', C.amber, 4,
    {absolute: true, x: 175, y: 145, cornerRadius: 4});
  d.rect(page, 'M16 HIGHLIGHT', 700, 95, '#e052524d', C.red, 4,
    {absolute: true, x: 175, y: 515, cornerRadius: 4});
  const notes = d.col(body, 'FOUR LINES DRIVE THIS CASE', 752, 742, 24);
  d.text(notes, 'FOUR LINES DRIVE THIS CASE.', 712, 75, 40, C.parchment, 'Bold');
  d.text(notes, 'dangerous and unusual weapons', 712, 110, 44, C.amber, 'Bold');
  d.text(notes, 'M-16 rifles and the like may be banned', 712, 140, 44, C.red, 'Bold');
  d.badge(notes, 'BUG-01 · P0', 330, C.red, C.text);
  d.text(notes, 'which branch wins?', 712, 100, 42, C.text, 'Bold', MONO);
  d.finish();
}

function frame10() {
  const d = new Doc('10_precedent_stack', MENU, 'THE CODEBASE', 'MCDONALD   ·   CAETANO   ·   BRUEN   ·   RAHIMI');
  const viewer = d.window(d.workspace, 'FOUR MORE RULINGS COMPLETED THE STACK', 1856, 880, true);
  const cards = d.row(viewer, 'RULINGS', 1816, 742, 18);
  const data = [
    ['MCDONALD', 'video/os/wireframes/assets/mcdonald_742.png', 'applied the right to the States', C.parchment],
    ['CAETANO', 'video/os/wireframes/assets/caetano_411.png', 'modern coverage', C.cyan],
    ['BRUEN', 'video/os/wireframes/assets/bruen_29.png', 'how and why', C.amber],
    ['RAHIMI', 'video/os/wireframes/assets/rahimi_680.png', 'founding practice', C.orange],
  ];
  for (const [title, img, line, color] of data) {
    const card = d.col(cards, title, 440, 742, 12, {fill: C.dim, stroke: color, strokeWeight: 2,
      padding: 14, cornerRadius: 8, clip: true});
    d.text(card, title, 412, 48, 30, color, 'Bold', MONO, 'none');
    const p = d.frame(card, `${title} PAGE`, 412, 490, {fill: C.parchment, clip: true});
    d.image(p, img, 412, 490, `${title} OPINION`, 'fit');
    d.text(card, line, 412, 120, 32, C.text, 'Bold');
  }
  d.finish();
}

function frame11() {
  const d = new Doc('11_statute_diff', MENU, 'BUG-05 · P1', 'COOK COUNTY   ·   CONNECTICUT   ·   STATUTES');
  const diff = d.window(d.workspace, 'NOW CHECK THE TWO STATUTES EXPLOITING THOSE OPINIONS', 1856, 880, true);
  const cols = d.row(diff, 'STATUTES', 1816, 700, 24);
  const cook = d.col(cols, 'COOK COUNTY', 884, 700, 18, {fill: C.dim, stroke: C.orange, strokeWeight: 2,
    padding: 22, cornerRadius: 8});
  d.text(cook, 'COOK COUNTY', 840, 55, 38, C.orange, 'Bold', MONO, 'none');
  d.text(cook, 'named rifles', 840, 60, 36, C.text, 'Bold');
  d.text(cook, 'AR-15 · AK rifles · Galil · Ruger Mini-14', 840, 115, 34, C.parchment, 'Bold', MONO);
  for (const line of ['pistol grip', 'telescoping stock', 'barrel shroud', 'muzzle brake'])
    d.text(cook, line, 840, 46, 34, C.text, 'Regular', MONO, 'none');
  d.text(cook, 'zero centerfire limit', 840, 48, 38, C.red, 'Bold', MONO, 'none');
  d.text(cook, 'zero caliber limit', 840, 48, 38, C.red, 'Bold', MONO, 'none');
  const conn = d.col(cols, 'CONNECTICUT', 884, 700, 18, {fill: C.dim, stroke: C.cyan, strokeWeight: 2,
    padding: 22, cornerRadius: 8});
  d.text(conn, 'CONNECTICUT', 840, 55, 38, C.cyan, 'Bold', MONO, 'none');
  d.text(conn, 'named centerfire models', 840, 60, 36, C.text, 'Bold');
  d.text(conn, 'semiautomatic centerfire rifle\ndetachable magazine', 840, 115, 34, C.parchment, 'Bold', MONO);
  for (const line of ['telescoping stock', 'forward grip', 'flash suppressor', 'grenade launcher', 'pistol grip'])
    d.text(conn, line, 840, 46, 34, C.text, 'Regular', MONO, 'none');
  d.text(conn, 'centerfire rifles only', 840, 48, 38, C.amber, 'Bold', MONO, 'none');
  d.text(diff, 'Neither law bans every semiautomatic rifle. Both ban named models and listed hardware.', 1816, 90, 40, C.text, 'Bold');
  d.finish();
}

[frame01, frame02, frame03, frame04, frame05, frame06, frame07, frame08, frame09, frame10, frame11].forEach(fn => fn());
