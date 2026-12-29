import test from 'node:test';
import assert from 'node:assert/strict';
import { createSampleState, POSTS } from '../hosted/approval/sample-data.mjs';

test('sample scheduled dates fall in the coming days and history is recent', () => {
  const now = new Date('2026-12-29T15:30:00.000Z');
  const state = createSampleState(now);
  const start = now.getTime();
  const weekAhead = start + 8 * 24 * 60 * 60 * 1000;
  const weekAgo = start - 8 * 24 * 60 * 60 * 1000;

  for (const post of state.posts) {
    const scheduled = new Date(post.scheduledAt).getTime();
    assert.ok(scheduled > start, `${post.id} should be scheduled after now`);
    assert.ok(scheduled < weekAhead, `${post.id} should be scheduled within the coming week`);
  }

  for (const entry of state.log) {
    const at = new Date(entry.at).getTime();
    assert.ok(at < start, `${entry.id} should be in the past`);
    assert.ok(at > weekAgo, `${entry.id} should be recent`);
  }
});

test('sample copy does not name weekdays that can drift from relative dates', () => {
  const weekday = /\b(lunes|martes|miércoles|jueves|viernes|sábado|domingo)\b/i;
  for (const post of POSTS) {
    assert.doesNotMatch(post.copy, weekday, post.id);
  }
});
