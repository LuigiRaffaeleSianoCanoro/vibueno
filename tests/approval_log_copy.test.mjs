import test from 'node:test';
import assert from 'node:assert/strict';
import { actionLabel, versionIndexForPost, versionLabel } from '../hosted/approval/log-copy.mjs';
import { createSampleState } from '../hosted/approval/sample-data.mjs';
import { saveCopy } from '../hosted/approval/state.mjs';
import { reviewPayloadForToken } from '../hosted/approval/review.mjs';

test('decision log actions render as natural past tense', () => {
  assert.equal(actionLabel('aprobar'), 'aprobó');
  assert.equal(actionLabel('rechazar'), 'rechazó');
  assert.equal(actionLabel('editar'), 'editó el copy');
  assert.equal(actionLabel('pedir cambios'), 'pidió cambios');
  assert.equal(actionLabel('restaurar'), 'restauró el original');
  assert.equal(
    actionLabel('aprobación invalidada: el copy cambió'),
    'La aprobación se anuló porque cambió el copy',
  );
  assert.equal(actionLabel('lo mandó a Approval'), 'lo envió a revisión');
  assert.equal(actionLabel('lo envió a revisión'), 'lo envió a revisión');

});

test('fingerprints map to readable version labels', () => {
  const state = createSampleState();
  const post = state.posts.find((item) => item.id === 'cb-ig-cena');
  const next = saveCopy(state, {
    postId: post.id,
    copy: `${post.copy} Cupos limitados.`,
    actor: { name: 'Ana López', role: 'Aprobadora' },
    at: new Date().toISOString(),
  });
  const updated = next.posts.find((item) => item.id === post.id);
  const index = versionIndexForPost(updated, next.log, post.id);
  assert.equal(versionLabel(index, post.fingerprint), 'Versión 1');
  assert.equal(versionLabel(index, updated.fingerprint), 'Versión 2');
});

test('client review payload log does not include fingerprints', () => {
  const state = createSampleState();
  const payload = reviewPayloadForToken(state, 'costa-blu-demo');
  assert.equal(payload.ok, true);
  assert.ok(payload.log.length > 0);
  for (const entry of payload.log) {
    assert.equal(entry.fingerprint, undefined);
  }
});
