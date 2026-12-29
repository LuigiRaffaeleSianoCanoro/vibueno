import test from 'node:test';
import assert from 'node:assert/strict';
import { isolatedBuild, removeIsolatedBuild } from './helpers/isolated-build.mjs';

const ORIGIN = 'https://app.vibueno.example';
const SHA = 'abc123def4567890abcdef1234567890abcdef12';

test('GET /approval serves the agency marker', async (t) => {
  const { root, worker } = await isolatedBuild(SHA);
  t.after(() => removeIsolatedBuild(root));
  const res = await worker.default.fetch(new Request(`${ORIGIN}/approval`));
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /data-testid="vibueno-approval"/);
});

test('GET /review/<token> serves the client marker', async (t) => {
  const { root, worker } = await isolatedBuild(SHA);
  t.after(() => removeIsolatedBuild(root));
  const res = await worker.default.fetch(new Request(`${ORIGIN}/review/costa-blu-demo`));
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /data-testid="vibueno-review"/);
});

test('GET /review with an unknown token still serves the review page', async (t) => {
  const { root, worker } = await isolatedBuild(SHA);
  t.after(() => removeIsolatedBuild(root));
  const res = await worker.default.fetch(new Request(`${ORIGIN}/review/no-such-token`));
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /data-testid="vibueno-review"/);
  assert.match(html, /Link no válido/);
});

test('HEAD /approval returns 200 without body', async (t) => {
  const { root, worker } = await isolatedBuild(SHA);
  t.after(() => removeIsolatedBuild(root));
  const res = await worker.default.fetch(new Request(`${ORIGIN}/approval`, { method: 'HEAD' }));
  assert.equal(res.status, 200);
  assert.equal(await res.text(), '');
});

test('/ and /api/version keep working', async (t) => {
  const { root, worker } = await isolatedBuild(SHA);
  t.after(() => removeIsolatedBuild(root));
  const shell = await worker.default.fetch(new Request(`${ORIGIN}/`));
  assert.equal(shell.status, 200);
  assert.match(await shell.text(), /data-testid="vibueno-shell"/);
  const version = await worker.default.fetch(new Request(`${ORIGIN}/api/version`));
  assert.equal(version.status, 200);
  const body = await version.json();
  assert.equal(body.ok, true);
  assert.equal(body.sha, SHA);
});
