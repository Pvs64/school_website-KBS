const cacheService = require('../services/cacheService');

const buildCacheKey = (prefix, req) => `cache:${prefix}:${req.originalUrl}`;

const cacheResponse = (prefix, ttlSeconds = 120) => async (req, res, next) => {
  if (
    req.method !== 'GET' ||
    req.user ||
    req.query?.includeAll === 'true' ||
    process.env.DISABLE_RESPONSE_CACHE === 'true'
  ) {
    return next();
  }

  const key = buildCacheKey(prefix, req);
  try {
    const cached = await cacheService.get(key);
    if (cached !== null) {
      res.setHeader('X-Cache', 'HIT');
      res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      return res.status(200).json(cached);
    }
  } catch {
    return next();
  }

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode === 200 && body && body.success !== false) {
      res.setHeader('X-Cache', 'MISS');
      res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      cacheService.set(key, body, ttlSeconds).catch(() => {});
    }
    return originalJson(body);
  };

  return next();
};

const invalidateCache = (...prefixes) => (req, res, next) => {
  const targets = prefixes.flat().filter(Boolean).map((p) => `cache:${p}:`);
  res.on('finish', () => {
    if (res.statusCode >= 200 && res.statusCode < 400 && targets.length > 0) {
      cacheService.delByPrefix(...targets).catch(() => {});
    }
  });
  return next();
};

module.exports = {
  cacheResponse,
  invalidateCache,
};
