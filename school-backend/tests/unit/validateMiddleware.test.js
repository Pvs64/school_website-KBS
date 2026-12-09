const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  requireFields,
  validateEmailField,
  validateEnumField,
  validateObjectIdParam,
  validatePaginationQuery,
  validatePasswordStrength,
} = require('../../src/middleware/validateMiddleware');

const runMiddleware = (mw, req) =>
  new Promise((resolve) => {
    mw(req, {}, (err) => resolve(err || null));
  });

describe('validateMiddleware', () => {
  it('enforces required fields', async () => {
    const err = await runMiddleware(requireFields(['name', 'email']), { body: { name: 'John' } });
    assert.equal(err.statusCode, 400);
    assert.equal(err.code, 'VALIDATION_ERROR');

    const ok = await runMiddleware(requireFields(['name', 'email']), {
      body: { name: 'John', email: 'john@example.com' },
    });
    assert.equal(ok, null);
  });

  it('validates email format and enum values', async () => {
    const badEmail = await runMiddleware(validateEmailField('email', { required: true }), {
      body: { email: 'not-an-email' },
    });
    assert.equal(badEmail.statusCode, 400);

    const goodEmail = await runMiddleware(validateEmailField('email', { required: true }), {
      body: { email: 'admin@kbs.edu.in' },
    });
    assert.equal(goodEmail, null);

    const badEnum = await runMiddleware(validateEnumField('status', ['New', 'Resolved']), {
      body: { status: 'Unknown' },
    });
    assert.equal(badEnum.statusCode, 400);
  });

  it('validates Mongo ObjectIds, pagination params, and password strength', async () => {
    const badId = await runMiddleware(validateObjectIdParam('id'), { params: { id: '123' } });
    assert.equal(badId.statusCode, 400);
    assert.equal(badId.code, 'INVALID_ID');

    const normReq = { query: { page: 'abc', limit: '500' } };
    const pageErr = await runMiddleware(validatePaginationQuery({ maxLimit: 100 }), normReq);
    assert.equal(pageErr, null);
    assert.equal(normReq.query.page, 1);
    assert.equal(normReq.query.limit, 100);

    const weakPass = await runMiddleware(validatePasswordStrength('newPassword'), {
      body: { newPassword: 'short' },
    });
    assert.equal(weakPass.statusCode, 400);

    const strongPass = await runMiddleware(validatePasswordStrength('newPassword'), {
      body: { newPassword: 'StrongPass1!' },
    });
    assert.equal(strongPass, null);
  });
});
