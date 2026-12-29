import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parse, render, build } from './build.mjs';

test('reads title and date, and shows month and year', () => {
  const p = parse('My First Piece.md', '---\ntitle: "Hi: there"\ndate: 2026-12-29\n---\n\nWords');
  assert.deepEqual([p.slug, p.title, p.when, p.body], ['my-first-piece', 'Hi: there', 'December 2026', 'Words']);
});
test('works without front matter or with a bad date', () => {
  assert.equal(parse('a-b.md', '# Real title\n\nWords').title, 'Real title');
  assert.equal(parse('a-b.md', 'Words').title, 'A b');
  assert.equal(parse('a.md', '---\ndate: soon\n---\nWords').when, '');
});
test('points pictures at the writing folder', () => {
  assert.match(render(parse('a.md', '![x](p.jpg)')).html, /src="\.\.\/p\.jpg"/);
  assert.match(render(parse('a.md', '![x](https://e.com/p.jpg)')).html, /src="https:/);
});
test('lists newest first, escapes titles, removes deleted pieces', () => {
  const from = mkdtempSync(join(tmpdir(), 'w-')), to = mkdtempSync(join(tmpdir(), 'o-'));
  writeFileSync(join(from, 'old.md'), '---\ntitle: Old <b>\ndate: 2025-01-02\n---\nx');
  writeFileSync(join(from, 'new.md'), '---\ntitle: New\ndate: 2026-01\n---\nx');
  build(from, to);
  const list = readFileSync(join(to, 'index.html'), 'utf8');
  assert.ok(list.indexOf('New') < list.indexOf('Old &lt;b&gt;'));
  rmSync(join(from, 'old.md')); build(from, to);
  assert.ok(!existsSync(join(to, 'old')));
});
