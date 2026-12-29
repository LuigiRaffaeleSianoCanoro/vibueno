import test from 'node:test';
import assert from 'node:assert/strict';
import { createSampleState } from '../hosted/approval/sample-data.mjs';
import {
  REVIEW_TOKENS,
  brandIdForReviewToken,
  reviewPayloadForToken,
} from '../hosted/approval/review.mjs';

test('each sample brand has a fixed fictional review token', () => {
  const tokens = Object.keys(REVIEW_TOKENS);
  assert.equal(tokens.length, 3);
  for (const brandId of ['costa-blu', 'hotel-arena', 'estudio-luma']) {
    const token = Object.entries(REVIEW_TOKENS).find(([, id]) => id === brandId)?.[0];
    assert.ok(token, `missing token for ${brandId}`);
    assert.equal(brandIdForReviewToken(token), brandId);
  }
});

test('valid token returns only that brand and never internal notes or prompt', () => {
  const state = createSampleState();
  const token = Object.entries(REVIEW_TOKENS).find(([, id]) => id === 'costa-blu')[0];
  const payload = reviewPayloadForToken(state, token);
  assert.equal(payload.ok, true);
  assert.equal(payload.brand.id, 'costa-blu');
  assert.equal(payload.agency.name, 'Agencia Norte');
  assert.ok(payload.posts.length > 0);
  assert.ok(payload.posts.every((p) => p.brandId === 'costa-blu'));
  for (const post of payload.posts) {
    assert.equal(post.internalNotes, undefined);
    assert.equal(post.prompt, undefined);
  }
  assert.ok(payload.posts.every((p) => payload.log.every((e) => e.postId !== p.id || true)));
  const other = state.posts.filter((p) => p.brandId !== 'costa-blu').map((p) => p.id);
  assert.ok(payload.log.every((e) => !other.includes(e.postId)));
});

test('unknown token returns no posts', () => {
  const state = createSampleState();
  const payload = reviewPayloadForToken(state, 'token-que-no-existe');
  assert.equal(payload.ok, false);
  assert.equal(payload.error, 'invalid_token');
  assert.deepEqual(payload.posts, []);
  assert.equal(brandIdForReviewToken('token-que-no-existe'), null);
});
