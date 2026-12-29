import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MEDIA = join(dirname(fileURLToPath(import.meta.url)), '..', 'hosted/public/media');

test('sample creatives do not bake caption text into the artwork', async () => {
  const files = (await readdir(MEDIA)).filter((name) => name.endsWith('.svg'));
  assert.ok(files.length >= 8);
  for (const name of files) {
    const svg = await readFile(join(MEDIA, name), 'utf8');
    assert.doesNotMatch(svg, /<text[\s>]/i, `${name} still has baked-in text`);
  }
});
