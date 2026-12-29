import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml } from '../hosted/approval/escape.mjs';

test('escapeHtml neutralizes tags and quotes', () => {
  assert.equal(
    escapeHtml(`<img src=x onerror="alert(1)">`),
    '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;',
  );
  assert.equal(escapeHtml(`Tom & Jerry's`), 'Tom &amp; Jerry&#39;s');
});
