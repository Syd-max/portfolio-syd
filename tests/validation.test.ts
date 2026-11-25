import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseProject, safeUrl, imageExtension } from '../src/lib/validation.ts';
function valid() {
  const f = new FormData();
  Object.entries({
    title: 'Real project',
    slug: 'real-project',
    category: 'Web application',
    summary: 'A real project summary',
    description: 'A detailed and authentic project story.',
    technologies: 'React, SQL, React',
    image_url: '',
    github_url: '',
    live_url: 'https://example.com',
    status: 'draft',
    sort_order: '0',
  }).forEach(([k, v]) => f.set(k, v));
  return f;
}
test('validates project input and deduplicates actual technologies', () => {
  const p = parseProject(valid());
  assert.deepEqual(p.technologies, ['React', 'SQL']);
  assert.equal(p.status, 'draft');
  assert.equal(p.featured, false);
  assert.equal(p.image_url, null);
  assert.equal(p.live_url, 'https://example.com/');
});
test('rejects unsafe links', () => {
  for (const url of [
    'javascript:alert(1)',
    'data:text/html,test',
    'http://example.com',
    'https://user:secret@example.com',
  ])
    assert.throws(() => safeUrl(url));
});
test('rejects invalid status, slug, display order, and missing descriptions', () => {
  for (const [key, value] of [
    ['status', 'public'],
    ['slug', '../../admin'],
    ['slug', 'foo--bar'],
    ['sort_order', '1.5'],
    ['sort_order', '-1'],
    ['sort_order', ''],
    ['description', ''],
  ]) {
    const f = valid();
    f.set(key, value);
    assert.throws(() => parseProject(f));
  }
});
test('enforces field bounds and list limits', () => {
  const f = valid();
  f.set('title', 'x'.repeat(101));
  assert.throws(() => parseProject(f));
  f.set('title', 'Valid');
  f.set('technologies', Array.from({ length: 21 }, (_, i) => `tool${i}`).join(','));
  assert.throws(() => parseProject(f));
});
test('checks upload bytes instead of trusting declared MIME types', () => {
  assert.equal(
    imageExtension(new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), 'image/png'),
    'png',
  );
  assert.equal(imageExtension(new Uint8Array([255, 216, 255]), 'image/jpeg'), 'jpg');
  assert.throws(() =>
    imageExtension(new TextEncoder().encode('<svg onload="alert(1)"/>'), 'image/png'),
  );
  assert.throws(() => imageExtension(new Uint8Array([255, 216, 255]), 'image/svg+xml'));
});
