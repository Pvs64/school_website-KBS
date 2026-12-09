const cacheService = require('../services/cacheService');
const { ApiError } = require('./errorMiddleware');

const IDEMPOTENCY_TTL_SECONDS = 600;
const LOCK_TTL_SECONDS = 30;
const KEY_PATTERN = /^[a-zA-Z0-9_-]{8,128}$/;

const idempotency = ({ ttlSeconds = IDEMPOTENCY_TTL_SECONDS } = {}) => async (req, res, next) => {
  const rawKey = req.get('Idempotency-Key') || req.get('X-Idempotency-Key');
  if (!rawKey) return next();

  const key = String(rawKey).trim();
  if (!KEY_PATTERN.test(key)) {
    return next(
      new ApiError(
        400,
        'Idempotency-Key must be 8 to 128 characters of letters, numbers, hyphens, or underscores'
      )
    );
  }

  const actorScope = req.user?._id ? req.user._id.toString() : req.ip || 'anon';
  const cacheKey = `idemp:${req.method}:${req.baseUrl}${req.path}:${actorScope}:${key}`;

  try {
    const existing = await cacheService.get(cacheKey);
    if (existing) {
      if (existing.pending) {
        return next(new ApiError(409, 'A request with this Idempotency-Key is already in progress'));
      }
      res.setHeader('X-Idempotency-Replay', 'true');
      return res.status(existing.statusCode || 200).json(existing.body);
    }

    await cacheService.set(cacheKey, { pending: true }, LOCK_TTL_SECONDS);
  } catch {
    return next();
  }

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode >= 200 && res.statusCode < 500) {
      cacheService
        .set(cacheKey, { statusCode: res.statusCode, body }, ttlSeconds)
        .catch(() => {});
    } else {
      cacheService.del(cacheKey).catch(() => {});
    }
    return originalJson(body);
  };

  res.on('close', () => {
    if (!res.writableEnded) {
      cacheService.del(cacheKey).catch(() => {});
    }
  });

  return next();
};

module.exports = {
  idempotency,
};
