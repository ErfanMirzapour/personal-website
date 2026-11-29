import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

test('scroll-driven animations survive CSS minification', () => {
  // The minifier folds animation-timeline into the `animation` shorthand.
  // Browsers reject that form, which silently drops the whole animation.
  const dir = 'dist/_astro';
  const css = readdirSync(dir)
    .filter((f) => f.endsWith('.css'))
    .map((f) => readFileSync(join(dir, f), 'utf8'))
    .join('\n');
  for (const timeline of [
    'scroll(root)',
    '--hero',
    '--about',
    '--timeline',
    'view()',
  ]) {
    assert.ok(
      css.includes(`animation-timeline:${timeline}`),
      `missing ${timeline}`,
    );
  }
  const shorthands = [...css.matchAll(/[;{]animation:([^;}]*)/g)].map(
    (m) => m[1],
  );
  assert.ok(shorthands.length > 0);
  for (const value of shorthands) {
    assert.doesNotMatch(
      value,
      /view\(|scroll\(|(^|\s)--/,
      `animation:${value}`,
    );
  }
});
