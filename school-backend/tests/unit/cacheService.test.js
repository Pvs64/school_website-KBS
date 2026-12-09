const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const cacheService = require('../../src/services/cacheService');
const { idempotency } = require('../../src/middleware/idempotencyMiddleware');

describe('cacheService and idempotencyMiddleware', () => {
  beforeEach(async () => {
    await cacheService.flushAll();
  });

  it('stores, reads, invalidates by prefix, and caches via getOrSet', async () => {
    let calls = 0;
    const loader = async () => {
      calls += 1;
      return { count: 42 };
    };

    const first = await cacheService.getOrSet('cache:teachers:/api/teachers', 60, loader);
    const second = await cacheService.getOrSet('cache:teachers:/api/teachers', 60, loader);
    assert.equal(first.hit, false);
    assert.equal(second.hit, true);
    assert.equal(calls, 1);

    await cacheService.set('cache:events:/api/events', { count: 5 }, 60);
    await cacheService.delByPrefix('cache:teachers:');

    assert.equal(await cacheService.get('cache:teachers:/api/teachers'), null);
    assert.deepEqual(await cacheService.get('cache:events:/api/events'), { count: 5 });
  });

  it('replays identical JSON responses for matching Idempotency-Key', async () => {
    const mw = idempotency({ ttlSeconds: 60 });

    const req1 = {
      method: 'POST',
      baseUrl: '/api/contact',
      path: '/',
      ip: '127.0.0.1',
      get: (h) => (h === 'Idempotency-Key' ? 'test-idemp-key-001' : undefined),
    };
    const headers1 = {};
    const res1 = {
      statusCode: 201,
      setHeader: (k, v) => {
        headers1[k] = v;
      },
      on: () => {},
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.sent = body;
        return this;
      },
    };

    await mw(req1, res1, () => {});
    res1.status(201).json({ success: true, id: 'created-1' });
    await new Promise((r) => setTimeout(r, 10));

    const headers2 = {};
    let nextCalled = false;
    const res2 = {
      statusCode: 200,
      setHeader: (k, v) => {
        headers2[k] = v;
      },
      on: () => {},
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.sent = body;
        return this;
      },
    };

    await mw(req1, res2, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res2.statusCode, 201);
    assert.equal(headers2['X-Idempotency-Replay'], 'true');
    assert.deepEqual(res2.sent, { success: true, id: 'created-1' });
  });
});
