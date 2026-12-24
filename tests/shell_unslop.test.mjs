import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const SHELL_PATH = join(dirname(fileURLToPath(import.meta.url)), '../hosted/public/shell.html');

async function readShell() {
  return readFile(SHELL_PATH, 'utf8');
}

test('shell.html keeps required foundation markers', async () => {
  const html = await readShell();
  assert.match(html, /data-testid="vibueno-shell"/);
  assert.match(html, /<title>Vibueno<\/title>/);
  assert.match(html, /<link rel="manifest" href="\/manifest\.webmanifest" \/>/);
});

test('shell.html must not expose internal ticket IDs', async () => {
  const html = await readShell();
  assert.doesNotMatch(html, /FAB-\d+/i);
});

test('shell.html must not contain dev jargon or internal status copy', async () => {
  const html = await readShell();
  const banned = [
    'Shell placeholder',
    '/api/version',
    'skill de verificación',
    'sin login aún',
  ];
  for (const phrase of banned) {
    assert.ok(!html.includes(phrase), `shell must not contain: ${phrase}`);
  }
});

test('shell.html must not use decorative status pills', async () => {
  const html = await readShell();
  assert.doesNotMatch(html, /class="pill"/);
});
