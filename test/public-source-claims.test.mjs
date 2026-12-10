import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const files = [
  'index.html', 'README.md', 'src/HomePage.tsx',
  'src/methodologyData.ts', 'src/AwardsPage.tsx', 'src/HistoryPage.tsx',
];
const absoluteClaim = /\bno imputation\b|\bevery (?:metric|number|value|published score) (?:traces?|traced|links?|is\s+traceable)\b|\bevery source URL\b|\bper-metric source (?:URL|chain)\b/i;

test('public copy does not promise direct sources for all metrics or rule out estimates', () => {
  for (const file of files) {
    const copy = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(copy, absoluteClaim, file);
  }
});
