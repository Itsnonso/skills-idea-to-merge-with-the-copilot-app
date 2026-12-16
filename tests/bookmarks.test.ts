import assert from 'node:assert/strict';
import test from 'node:test';

import {
  formatBookmark,
  normalizeUrl,
  parseStoredBookmarks,
} from '../src/lib/bookmarks.ts';

test('normalizes a URL with or without https to the same value', () => {
  assert.equal(normalizeUrl('example.com'), normalizeUrl('https://example.com'));
  assert.equal(normalizeUrl('example.com'), 'https://example.com/');
});

test('recovers from empty, corrupted, legacy, and non-array storage values', () => {
  const cases = [null, '', '{broken', '["legacy-url"]', '{"url":"https://example.com"}', '[null, 42]'];

  for (const raw of cases) {
    assert.doesNotThrow(() => parseStoredBookmarks(raw));
    assert.deepEqual(parseStoredBookmarks(raw), []);
  }
});

test('drops malformed entries while retaining valid bookmarks', () => {
  const valid = { url: 'https://example.com/', slug: 'mona-7fk2' };
  const raw = JSON.stringify([valid, { url: 'example.com', slug: 'mona-ab12' }, { url: valid.url, slug: 'bad' }]);

  assert.deepEqual(parseStoredBookmarks(raw), [valid]);
});

test('formats a bookmark with the exact separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com/', slug: 'mona-7fk2' }),
    'https://www.example.com/ :: mona-7fk2',
  );
});
