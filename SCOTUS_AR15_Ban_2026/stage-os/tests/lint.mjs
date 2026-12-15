import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(__dirname, '../src');

// Allowed owners of layout coordinates, stacking, and declared layers.
const PRIMITIVE_FILES = new Set(['primitives.tsx', 'primitives.css', 'layout.ts', 'fit.ts']);

// Scene source and style files that must obey the strict construction rules.
const TARGET_FILES = fs
  .readdirSync(SRC_DIR)
  .filter((name) => {
    if (PRIMITIVE_FILES.has(name)) return false;
    return /^scenes.*\.(tsx|ts|css)$/.test(name) || name === 'styles.css';
  })
  .sort();

function stripCommentsPreserveLines(source) {
  // Replace block comments with equivalent newlines, and strip // line comments.
  let out = source.replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, ' '));
  out = out.replace(/(^|[^:\\])\/\/[^\n]*/g, '$1');
  return out;
}

const RULES = [
  {
    name: 'no-absolute-or-fixed-position',
    pattern: /\bposition\s*:\s*['"`]?(absolute|fixed)\b/i,
    message: 'position: absolute|fixed is forbidden outside primitives and Layer',
  },
  {
    name: 'no-negative-margin',
    pattern: /\bmargin(?:-(?:top|right|bottom|left|inline|block)|Top|Right|Bottom|Left|Inline|Block)?\s*:\s*['"`]?[^;},\n]*-\s*\d/,
    message: 'negative margin is forbidden in scene files and styles',
  },
  {
    name: 'no-translate',
    pattern: /\btranslate(?:[XYZ]|3d)?\s*\(|(?<![-\w])translate\s*:/i,
    message: 'translate is forbidden in scene files and styles',
  },
  {
    name: 'no-coordinates',
    pattern: /(?<![-\w])(left|top|right|bottom)\s*:/,
    message: 'left/top/right/bottom coordinates are forbidden outside WindowStack and primitives',
  },
  {
    name: 'no-z-index',
    pattern: /(?<![-\w])(z-index|zIndex)\s*:/,
    message: 'z-index is forbidden in scene files (owned exclusively by WindowStack)',
  },
];

const FORBIDDEN_IMPORTS = [
  {
    pattern: /from\s+['"][^'"]*BootIn['"]/,
    message: 'import Window/WindowStack from ./primitives instead of BootIn directly',
  },
  {
    pattern: /\b(CompactBorder|FitBox|DrawLine|Flicker|SourceLine)\b/,
    message: 'kit overlay/positioning components must be wrapped in ./primitives',
  },
];

const violations = [];

for (const file of TARGET_FILES) {
  const fullPath = path.join(SRC_DIR, file);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const cleaned = stripCommentsPreserveLines(raw);
  const lines = cleaned.split('\n');
  const rawLines = raw.split('\n');

  lines.forEach((line, idx) => {
    const lineNo = idx + 1;
    for (const rule of RULES) {
      if (rule.pattern.test(line)) {
        violations.push(`${file}:${lineNo} [${rule.name}] ${rule.message}\n    ${rawLines[idx].trim()}`);
      }
    }
    if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      for (const imp of FORBIDDEN_IMPORTS) {
        if (imp.pattern.test(line)) {
          violations.push(`${file}:${lineNo} [primitives-only] ${imp.message}\n    ${rawLines[idx].trim()}`);
        }
      }
    }
  });
}

if (violations.length > 0) {
  console.error(`Layout lint FAILED (${violations.length} violation${violations.length === 1 ? '' : 's'}):\n`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}

console.log(`Layout lint PASSED: checked ${TARGET_FILES.join(', ')} (0 forbidden positioning/coordinate/margin/translate/z-index rules)`);
