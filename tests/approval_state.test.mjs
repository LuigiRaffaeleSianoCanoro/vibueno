import test from 'node:test';
import assert from 'node:assert/strict';
import { createSampleState, AGENCY, BRANDS, POSTS } from '../hosted/approval/sample-data.mjs';
import {
  approvePost,
  rejectPost,
  requestChanges,
  saveCopy,
  saveAndApprove,
  restoreOriginal,
  queueForBrand,
  decidedForBrand,
  clientVisiblePost,
} from '../hosted/approval/state.mjs';
import { fingerprintPost, countXCharacters } from '../hosted/approval/fingerprint.mjs';

const AGENCY_ACTOR = { name: 'Ana López', role: 'Aprobadora' };
const CLIENT_ACTOR = { name: 'Lucía Ferrer', role: 'Cliente' };
const NOW = '2026-11-21T18:00:00-03:00';

function pendingCostaBlu(state) {
  return state.posts.find((p) => p.brandId === 'costa-blu' && p.status === 'pendiente');
}

function approvedCostaBlu(state) {
  return state.posts.find((p) => p.brandId === 'costa-blu' && p.status === 'aprobado');
}

test('sample data is fictional, scoped, and covers required statuses and networks', () => {
  assert.equal(AGENCY.name, 'Agencia Norte');
  assert.deepEqual(
    BRANDS.map((b) => b.name).sort(),
    ['Costa Blu', 'Estudio Luma', 'Hotel Arena'],
  );
  assert.ok(POSTS.length >= 8 && POSTS.length <= 12);
  const networks = new Set(POSTS.map((p) => p.network));
  assert.ok(networks.has('instagram') && networks.has('x') && networks.has('linkedin'));
  const statuses = new Set(POSTS.map((p) => p.status));
  for (const status of ['pendiente', 'cambios_pedidos', 'aprobado', 'rechazado']) {
    assert.ok(statuses.has(status), `missing status ${status}`);
  }
  const state = createSampleState();
  assert.ok(approvedCostaBlu(state), 'Costa Blu needs an approved post for invalidation checks');
  assert.equal(queueForBrand(state, 'estudio-luma').length, 0);
});

test('approve moves a pending post out of the queue and logs actor, time, fingerprint', () => {
  const state = createSampleState();
  const post = pendingCostaBlu(state);
  const next = approvePost(state, { postId: post.id, actor: AGENCY_ACTOR, at: NOW });
  const updated = next.posts.find((p) => p.id === post.id);
  assert.equal(updated.status, 'aprobado');
  assert.equal(updated.approvedFingerprint, post.fingerprint);
  assert.ok(!queueForBrand(next, 'costa-blu').some((p) => p.id === post.id));
  const entry = next.log.find((e) => e.postId === post.id && e.action === 'aprobar');
  assert.ok(entry);
  assert.equal(entry.author, 'Ana López');
  assert.equal(entry.role, 'Aprobadora');
  assert.equal(entry.at, NOW);
  assert.equal(entry.fingerprint, post.fingerprint);
});

test('reject without a comment fails and leaves the post pending', () => {
  const state = createSampleState();
  const post = pendingCostaBlu(state);
  assert.throws(
    () => rejectPost(state, { postId: post.id, comment: '   ', actor: AGENCY_ACTOR, at: NOW }),
    /comentario/i,
  );
  assert.equal(state.posts.find((p) => p.id === post.id).status, 'pendiente');
});

test('reject with a comment removes the post from the queue and stores the comment', () => {
  const state = createSampleState();
  const post = pendingCostaBlu(state);
  const next = rejectPost(state, {
    postId: post.id,
    comment: 'La terraza todavía está en obra.',
    actor: AGENCY_ACTOR,
    at: NOW,
  });
  assert.equal(next.posts.find((p) => p.id === post.id).status, 'rechazado');
  assert.ok(!queueForBrand(next, 'costa-blu').some((p) => p.id === post.id));
  const entry = next.log.find((e) => e.postId === post.id && e.action === 'rechazar');
  assert.equal(entry.comment, 'La terraza todavía está en obra.');
});

test('request changes keeps the post in the queue as cambios_pedidos', () => {
  const state = createSampleState();
  const post = pendingCostaBlu(state);
  const next = requestChanges(state, {
    postId: post.id,
    comment: 'Sacá la fecha del copy.',
    actor: AGENCY_ACTOR,
    at: NOW,
  });
  assert.equal(next.posts.find((p) => p.id === post.id).status, 'cambios_pedidos');
  assert.ok(queueForBrand(next, 'costa-blu').some((p) => p.id === post.id));
});

test('saving copy on an approved post invalidates the approval', () => {
  const state = createSampleState();
  const post = approvedCostaBlu(state);
  const next = saveCopy(state, {
    postId: post.id,
    copy: `${post.copy} Texto nuevo.`,
    actor: AGENCY_ACTOR,
    at: NOW,
  });
  const updated = next.posts.find((p) => p.id === post.id);
  assert.equal(updated.status, 'pendiente');
  assert.equal(updated.invalidated, true);
  assert.notEqual(updated.fingerprint, post.fingerprint);
  assert.ok(queueForBrand(next, 'costa-blu').some((p) => p.id === post.id));
  const invalidated = next.log.find(
    (e) => e.postId === post.id && e.action === 'aprobación invalidada: el copy cambió',
  );
  assert.ok(invalidated);
});

test('save and approve stores a new fingerprint and keeps version history', () => {
  const state = createSampleState();
  const post = state.posts.find((p) => p.network === 'x' && p.status === 'pendiente');
  const original = post.copy;
  const edited = 'Este viernes abrimos la terraza al atardecer. Reservá tu mesa. costablu.example/reservas';
  assert.ok(countXCharacters(edited) <= 280);
  const next = saveAndApprove(state, {
    postId: post.id,
    copy: edited,
    actor: AGENCY_ACTOR,
    at: NOW,
  });
  const updated = next.posts.find((p) => p.id === post.id);
  assert.equal(updated.copy, edited);
  assert.equal(updated.status, 'aprobado');
  assert.equal(updated.fingerprint, fingerprintPost(updated));
  assert.notEqual(updated.fingerprint, post.fingerprint);
  const approveEntry = [...next.log].reverse().find((e) => e.postId === post.id && e.action === 'aprobar');
  assert.equal(approveEntry.fingerprint, updated.fingerprint);
  const restored = restoreOriginal(next, { postId: post.id, actor: AGENCY_ACTOR, at: NOW });
  assert.equal(restored.posts.find((p) => p.id === post.id).copy, original);
});

test('X copy over 280 cannot be saved', () => {
  const state = createSampleState();
  const post = state.posts.find((p) => p.network === 'x' && p.status === 'pendiente');
  const tooLong = 'a'.repeat(281);
  assert.throws(
    () => saveCopy(state, { postId: post.id, copy: tooLong, actor: AGENCY_ACTOR, at: NOW }),
    /280/,
  );
});

test('repeating the same decision on the same fingerprint is idempotent', () => {
  const state = createSampleState();
  const post = pendingCostaBlu(state);
  const once = approvePost(state, { postId: post.id, actor: AGENCY_ACTOR, at: NOW });
  const twice = approvePost(once, { postId: post.id, actor: AGENCY_ACTOR, at: NOW });
  const approvals = twice.log.filter((e) => e.postId === post.id && e.action === 'aprobar');
  assert.equal(approvals.length, 1);

  const rejectedOnce = rejectPost(state, {
    postId: post.id,
    comment: 'La terraza todavía está en obra.',
    actor: AGENCY_ACTOR,
    at: NOW,
  });
  const rejectedTwice = rejectPost(rejectedOnce, {
    postId: post.id,
    comment: 'La terraza todavía está en obra.',
    actor: AGENCY_ACTOR,
    at: NOW,
  });
  assert.equal(rejectedTwice.log.filter((e) => e.postId === post.id && e.action === 'rechazar').length, 1);

  const changesOnce = requestChanges(state, {
    postId: post.id,
    comment: 'Sacá la fecha del copy.',
    actor: AGENCY_ACTOR,
    at: NOW,
  });
  const changesTwice = requestChanges(changesOnce, {
    postId: post.id,
    comment: 'Sacá la fecha del copy.',
    actor: AGENCY_ACTOR,
    at: NOW,
  });
  assert.equal(changesTwice.log.filter((e) => e.postId === post.id && e.action === 'pedir cambios').length, 1);
});

test('client actor is recorded as Cliente', () => {
  const state = createSampleState();
  const post = pendingCostaBlu(state);
  const next = approvePost(state, { postId: post.id, actor: CLIENT_ACTOR, at: NOW });
  const entry = next.log.find((e) => e.postId === post.id && e.action === 'aprobar');
  assert.equal(entry.role, 'Cliente');
});

test('client-visible post strips internal notes and the generation prompt', () => {
  const state = createSampleState();
  const post = state.posts.find((p) => p.internalNotes && p.prompt);
  const visible = clientVisiblePost(post);
  assert.equal(visible.internalNotes, undefined);
  assert.equal(visible.prompt, undefined);
  assert.equal(visible.copy, post.copy);
});

test('queue includes pending and changes-requested; decided lists the rest', () => {
  const state = createSampleState();
  const queue = queueForBrand(state, 'costa-blu');
  assert.ok(queue.every((p) => p.status === 'pendiente' || p.status === 'cambios_pedidos'));
  const decided = decidedForBrand(state, 'costa-blu');
  assert.ok(decided.some((p) => p.status === 'aprobado'));
});
