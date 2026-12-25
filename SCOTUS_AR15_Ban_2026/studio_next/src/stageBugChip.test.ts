import {readFileSync} from 'node:fs';
import {expect, it} from 'vitest';

const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8');

it('the bug color goes to the bug icon only, so the level icon shows on its badge', () => {
  expect(css).toContain('.stage .stage-bug > .bug-icon {');
  expect(css).not.toMatch(/\.stage \.stage-bug \.bug-icon\s*\{/);
});
