const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { sendSuccess, sendCreated, sendPaginated } = require('../../src/utils/apiResponse');
const { ApiError, errorHandler } = require('../../src/middleware/errorMiddleware');

const createMockRes = () => {
  const res = {
    statusCode: 200,
    payload: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.payload = body;
      return this;
    },
  };
  return res;
};

describe('apiResponse and errorHandler', () => {
  it('formats standard success, created, and paginated payloads', () => {
    const res1 = createMockRes();
    sendSuccess(res1, { id: 1 }, { message: 'OK' });
    assert.equal(res1.statusCode, 200);
    assert.deepEqual(res1.payload, { success: true, message: 'OK', data: { id: 1 } });

    const res2 = createMockRes();
    sendCreated(res2, { id: 2 }, 'Created');
    assert.equal(res2.statusCode, 201);
    assert.equal(res2.payload.success, true);

    const res3 = createMockRes();
    sendPaginated(res3, [{ id: 1 }, { id: 2 }], { total: 5, page: 1, limit: 2 });
    assert.equal(res3.payload.count, 2);
    assert.equal(res3.payload.total, 5);
    assert.equal(res3.payload.pages, 3);
  });

  it('translates Mongoose CastError, duplicate key, and Multer file size limits cleanly', () => {
    const req = { method: 'GET', originalUrl: '/api/teachers/bad', requestId: 'req-1' };

    const castRes = createMockRes();
    errorHandler({ name: 'CastError' }, req, castRes, () => {});
    assert.equal(castRes.statusCode, 400);
    assert.equal(castRes.payload.code, 'INVALID_ID');

    const dupRes = createMockRes();
    errorHandler({ code: 11000, keyPattern: { slug: 1 } }, req, dupRes, () => {});
    assert.equal(dupRes.statusCode, 409);
    assert.equal(dupRes.payload.code, 'DUPLICATE_KEY');

    const sizeRes = createMockRes();
    errorHandler({ code: 'LIMIT_FILE_SIZE' }, req, sizeRes, () => {});
    assert.equal(sizeRes.statusCode, 400);
    assert.equal(sizeRes.payload.code, 'FILE_TOO_LARGE');

    const apiErr = new ApiError(422, 'Custom error', { code: 'UNPROCESSABLE' });
    const apiRes = createMockRes();
    errorHandler(apiErr, req, apiRes, () => {});
    assert.equal(apiRes.statusCode, 422);
    assert.equal(apiRes.payload.code, 'UNPROCESSABLE');
    assert.equal(apiRes.payload.requestId, 'req-1');
  });
});
