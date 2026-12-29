import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

async function readPublic(name) {
  return readFile(join(ROOT, 'hosted/public', name), 'utf8');
}

test('approval HTML has the Galera marker and Spanish copy with accents', async () => {
  const html = await readPublic('approval.html');
  assert.match(html, /data-testid="vibueno-approval"/);
  assert.match(html, /Para revisar/);
  assert.match(html, /Historial de decisiones/);
  assert.match(html, /Aprobar/);
  assert.match(html, /Rechazar/);
});

test('review HTML has the client marker', async () => {
  const html = await readPublic('review.html');
  assert.match(html, /data-testid="vibueno-review"/);
});

test('active queue row has no colored left border', async () => {
  const css = await readPublic('approval.css');
  assert.doesNotMatch(css, /\.queue-row\.is-active[^{]*\{[^}]*border-left\s*:/s);
  assert.doesNotMatch(css, /border-left\s*:\s*[^;]*(#1[fF]5[cC]4[aA]|sage|green)/);
});

test('removed helper texts are absent from approval and review sources', async () => {
  const files = await Promise.all([
    readPublic('approval.html'),
    readPublic('review.html'),
    readPublic('approval.css'),
    readFile(join(ROOT, 'hosted/client/approval-app.js'), 'utf8'),
  ]);
  const banned = [
    'Deslizá a la izquierda para rechazar',
    'Deslizá para decidir',
    'Aprobar no publica ni programa nada',
    'Este comentario queda en la bitácora y no se publica',
    'Aprobar no publica ni programa nada.',
  ];
  for (const text of files) {
    for (const phrase of banned) {
      assert.ok(!text.includes(phrase), `must not contain: ${phrase}`);
    }
  }
});

test('reject dialog keeps only the non-obvious required-comment constraint', async () => {
  const html = await readPublic('approval.html');
  assert.match(html, /El comentario es obligatorio/);
});

test('dead Planning and Settings nav is not rendered as links', async () => {
  const html = await readPublic('approval.html');
  assert.doesNotMatch(html, />Planning</);
  assert.doesNotMatch(html, />Settings</);
  assert.doesNotMatch(html, /href="\/planning"/);
  assert.doesNotMatch(html, /href="\/settings"/);
});

test('approval and review shells stay hidden until the client renders', async () => {
  const approval = await readPublic('approval.html');
  const review = await readPublic('review.html');
  assert.match(approval, /data-testid="vibueno-approval"[^>]*hidden/);
  assert.match(review, /data-testid="vibueno-review"[^>]*hidden/);
});

test('queue rows lead with copy and a creative thumbnail', async () => {
  const app = await readFile(join(ROOT, 'hosted/client/approval-app.js'), 'utf8');
  assert.match(app, /queue-thumb/);
  assert.match(app, /copyLead\(post\.copy\)/);
});

test('mobile agency view keeps edit and queue navigation available', async () => {
  const css = await readPublic('approval.css');
  const app = await readFile(join(ROOT, 'hosted/client/approval-app.js'), 'utf8');
  assert.doesNotMatch(css, /\[data-testid='edit-copy'\]\s*\{\s*display:\s*none/);
  assert.match(app, /edit-copy/);
  assert.match(app, /back-to-queue/);
  assert.match(app, /Ver posts/);
  assert.doesNotMatch(app, /back\.textContent = 'Para revisar'/);
});

test('approval sources do not call remote APIs or Worker bindings', async () => {
  const worker = await readFile(join(ROOT, 'hosted/worker.js'), 'utf8');
  assert.doesNotMatch(worker, /env\.DB/);
  assert.doesNotMatch(worker, /env\.KV/);
  const app = await readFile(join(ROOT, 'hosted/client/approval-app.js'), 'utf8');
  assert.doesNotMatch(app, /\bfetch\s*\(/);
  assert.doesNotMatch(app, /XMLHttpRequest/);
});
