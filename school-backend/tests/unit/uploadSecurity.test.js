const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { verifyFileMagicBytes, withRetry } = require('../../src/middleware/uploadMiddleware');
const { redactObject } = require('../../src/utils/logger');

describe('upload security and structured logger redaction', () => {
  it('validates file magic bytes and rejects mismatched binary signatures', () => {
    const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const validJpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
    const validPdf = Buffer.from('%PDF-1.7 sample');
    const spoofedPng = Buffer.from('not-actually-an-image');

    assert.equal(verifyFileMagicBytes(validPng, 'image/png'), true);
    assert.equal(verifyFileMagicBytes(validJpeg, 'image/jpeg'), true);
    assert.equal(verifyFileMagicBytes(validPdf, 'application/pdf'), true);
    assert.equal(verifyFileMagicBytes(spoofedPng, 'image/png'), false);
  });

  it('retries transient async errors with backoff before succeeding', async () => {
    let attempts = 0;
    const value = await withRetry(
      async () => {
        attempts += 1;
        if (attempts < 3) throw new Error('Transient error');
        return 'ok';
      },
      { attempts: 3, baseDelayMs: 5 }
    );
    assert.equal(value, 'ok');
    assert.equal(attempts, 3);
  });

  it('redacts sensitive credential keys before logging', () => {
    const redacted = redactObject({
      email: 'admin@kbs.edu.in',
      password: 'secret-value',
      nested: { token: 'jwt-abc', safe: 123 },
    });
    assert.equal(redacted.email, 'admin@kbs.edu.in');
    assert.equal(redacted.password, '[REDACTED]');
    assert.equal(redacted.nested.token, '[REDACTED]');
    assert.equal(redacted.nested.safe, 123);
  });
});
