const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  stripMongoOperators,
  sanitizeString,
  sanitizeUrl,
  parseStringArray,
  slugify,
  escapeCsvCell,
} = require('../../src/utils/sanitize');

describe('sanitize utility', () => {
  it('strips MongoDB operator keys and prototype-pollution keys recursively', () => {
    const input = JSON.parse(
      '{"name":"Alice","$where":"malicious","__proto__":{"polluted":true},"nested":{"$ne":null,"ok":"yes"}}'
    );
    const result = stripMongoOperators(input);
    assert.deepEqual(result, { name: 'Alice', nested: { ok: 'yes' } });
    assert.equal({}.polluted, undefined);
  });

  it('trims, strips control chars, strips emojis, and enforces max length in sanitizeString', () => {
    assert.equal(sanitizeString('  Hello\x00 World  ', 11), 'Hello World');
    assert.equal(sanitizeString('📢 Urgent Notice 🎉 School Holiday 🏫'), 'Urgent Notice School Holiday');
    assert.equal(sanitizeString('abcdef', 3), 'abc');
    assert.equal(sanitizeString(null), '');
  });

  it('allows safe URLs and blocks javascript/data payloads in sanitizeUrl', () => {
    assert.equal(sanitizeUrl('https://kbs.edu/logo.png'), 'https://kbs.edu/logo.png');
    assert.equal(sanitizeUrl('/defaults/hero.jpg'), '/defaults/hero.jpg');
    assert.equal(sanitizeUrl('javascript:alert(1)'), '');
    assert.equal(sanitizeUrl('data:text/html,<script>'), '');
  });

  it('normalizes comma strings and arrays in parseStringArray', () => {
    assert.deepEqual(parseStringArray('Physics, Chemistry , , Maths'), [
      'Physics',
      'Chemistry',
      'Maths',
    ]);
    assert.deepEqual(parseStringArray([' A ', '', 'B']), ['A', 'B']);
    assert.equal(slugify('Annual Function 2026!'), 'annual-function-2026');
  });

  it('neutralizes CSV formula injection in escapeCsvCell', () => {
    assert.equal(escapeCsvCell('=CMD("calc")'), '"\'=CMD(""calc"")"');
    assert.equal(escapeCsvCell('Normal text'), '"Normal text"');
  });
});
