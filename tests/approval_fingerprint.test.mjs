import test from 'node:test';
import assert from 'node:assert/strict';
import {
  fingerprintPost,
  countXCharacters,
  X_CHAR_LIMIT,
  X_URL_WEIGHT,
} from '../hosted/approval/fingerprint.mjs';

const base = {
  copy: 'Abrimos la terraza al atardecer. Reservá tu mesa.',
  network: 'instagram',
  scheduledAt: '2026-11-21T19:00:00-03:00',
};

test('same post content yields the same fingerprint', () => {
  assert.equal(fingerprintPost(base), fingerprintPost({ ...base }));
});

test('changing copy changes the fingerprint', () => {
  const next = fingerprintPost({ ...base, copy: `${base.copy} Cupos limitados.` });
  assert.notEqual(fingerprintPost(base), next);
});

test('changing network or schedule changes the fingerprint', () => {
  assert.notEqual(fingerprintPost(base), fingerprintPost({ ...base, network: 'x' }));
  assert.notEqual(
    fingerprintPost(base),
    fingerprintPost({ ...base, scheduledAt: '2026-11-22T19:00:00-03:00' }),
  );
});

test('fingerprint is a stable hex digest', () => {
  assert.match(fingerprintPost(base), /^[0-9a-f]{16,}$/);
});

test('X URL counts as 23 characters', () => {
  assert.equal(X_CHAR_LIMIT, 280);
  assert.equal(X_URL_WEIGHT, 23);
  assert.equal(countXCharacters('https://costablu.example/reservas'), 23);
  assert.equal(countXCharacters('Mesa lista https://costablu.example/reservas'), 11 + 23);
  assert.equal(
    countXCharacters('Ver https://a.example/x y https://b.example/y'),
    'Ver  y '.length + 23 + 23,
  );
});

test('X counter uses the weighted length against the 280 limit', () => {
  const under = `${'a'.repeat(257)} https://x.example/z`;
  assert.equal(countXCharacters(under), 257 + 1 + 23);
  assert.ok(countXCharacters(under) > X_CHAR_LIMIT);
  assert.equal(countXCharacters('a'.repeat(280)), 280);
  assert.equal(countXCharacters('a'.repeat(281)), 281);
});
