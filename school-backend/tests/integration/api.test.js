const path = require('node:path');
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'silent';
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const app = require('../../app');
const connectDB = require('../../src/config/db');
const cacheService = require('../../src/services/cacheService');
const ContactMessage = require('../../src/models/ContactMessage');
const Event = require('../../src/models/Event');

const HAS_LIVE_DB = Boolean(process.env.MONGODB_URI && process.env.JWT_SECRET);

describe('API integration tests', () => {
  let server;
  let baseUrl;
  let adminCookie = '';

  const requestJson = async (endpoint, { method = 'GET', headers = {}, body } = {}) => {
    const reqHeaders = { ...headers };
    if (adminCookie && !reqHeaders.Cookie) reqHeaders.Cookie = adminCookie;
    let payloadBody = body;
    if (body && typeof body === 'object' && !(body instanceof FormData)) {
      reqHeaders['Content-Type'] = 'application/json';
      payloadBody = JSON.stringify(body);
    }

    const res = await fetch(`${baseUrl}${endpoint}`, {
      method,
      headers: reqHeaders,
      body: payloadBody,
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = { raw: text };
    }
    return { status: res.status, headers: res.headers, json };
  };

  before(async () => {
    if (HAS_LIVE_DB) {
      await connectDB();
    }
    await cacheService.flushAll();
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await cacheService.flushAll();
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await cacheService.close().catch(() => {});
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close().catch(() => {});
    }
  });

  it('attaches X-Request-Id and enforces CORS + auth guards even before DB queries', async () => {
    const health = await requestJson('/api/health');
    assert.ok(health.headers.get('x-request-id'));
    assert.ok([200, 503].includes(health.status));

    const blockedCors = await requestJson('/api/contact', {
      method: 'POST',
      headers: { Origin: 'https://evil-attacker.example.com' },
      body: { name: 'Eve', email: 'e@example.com', subject: 'Hi', message: 'Test message body' },
    });
    assert.equal(blockedCors.status, 403);

    const unauthTeachers = await requestJson('/api/teachers', {
      method: 'POST',
      body: { name: 'Unauthorized' },
    });
    assert.equal(unauthTeachers.status, 401);

    const badObjectId = await requestJson('/api/teachers/not-valid-object-id');
    assert.equal(badObjectId.status, 400);
    assert.equal(badObjectId.json.code, 'INVALID_ID');
  });

  it('verifies readiness, cache HIT/MISS, auth flow, idempotency replay, and album-unlink transaction', async (t) => {
    if (!HAS_LIVE_DB) {
      t.skip('MONGODB_URI / JWT_SECRET not set in environment');
      return;
    }

    const ready = await requestJson('/api/health/ready');
    assert.equal(ready.status, 200);
    assert.equal(ready.json.status, 'ready');
    assert.equal(ready.json.dependencies.mongodb.status, 'up');

    await cacheService.flushAll();
    const firstTeachers = await requestJson('/api/teachers');
    assert.equal(firstTeachers.status, 200);
    assert.equal(firstTeachers.headers.get('x-cache'), 'MISS');

    const secondTeachers = await requestJson('/api/teachers');
    assert.equal(secondTeachers.status, 200);
    assert.equal(secondTeachers.headers.get('x-cache'), 'HIT');

    // Idempotent public contact form replay + cleanup
    const idempKey = `integ-contact-${Date.now()}`;
    const contactPayload = {
      name: 'Integration Test Parent',
      email: 'parent.integ@example.com',
      subject: 'Admission Enquiry',
      message: 'Testing idempotent contact form submission cleanly.',
    };
    const c1 = await requestJson('/api/contact', {
      method: 'POST',
      headers: { 'Idempotency-Key': idempKey },
      body: contactPayload,
    });
    assert.equal(c1.status, 201);
    const createdContactId = c1.json.data._id;

    const c2 = await requestJson('/api/contact', {
      method: 'POST',
      headers: { 'Idempotency-Key': idempKey },
      body: contactPayload,
    });
    assert.equal(c2.status, 201);
    assert.equal(c2.headers.get('x-idempotency-replay'), 'true');
    assert.equal(c2.json.data._id, createdContactId);

    await ContactMessage.findByIdAndDelete(createdContactId);

    if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
      const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: process.env.ADMIN_EMAIL,
          password: process.env.ADMIN_PASSWORD,
        }),
      });
      assert.equal(loginRes.status, 200);
      const setCookie = loginRes.headers.get('set-cookie') || '';
      adminCookie = setCookie.split(';')[0];
      assert.ok(setCookie.toLowerCase().includes('httponly'));

      // Verify transaction: deleting an album unlinks linked Event.galleryAlbumId
      const albRes = await requestJson('/api/gallery', {
        method: 'POST',
        body: {
          title: `Integ Temp Album ${Date.now()}`,
          eventDate: '2026-04-10',
          isPublished: false,
        },
      });
      assert.equal(albRes.status, 201);
      const albumId = albRes.json.data._id;

      const evRes = await requestJson('/api/events', {
        method: 'POST',
        body: {
          title: `Integ Linked Event ${Date.now()}`,
          eventDate: '2026-04-10',
          description: 'Linked event test',
          galleryAlbumId: albumId,
          isPublished: false,
        },
      });
      assert.equal(evRes.status, 201);
      const eventId = evRes.json.data._id;

      const delAlbRes = await requestJson(`/api/gallery/${albumId}`, { method: 'DELETE' });
      assert.equal(delAlbRes.status, 200);

      const updatedEvent = await Event.findById(eventId).lean();
      assert.equal(updatedEvent.galleryAlbumId, null);

      await requestJson(`/api/events/${eventId}`, { method: 'DELETE' });
      await requestJson('/api/auth/logout', { method: 'POST' });
    }
  });
});
