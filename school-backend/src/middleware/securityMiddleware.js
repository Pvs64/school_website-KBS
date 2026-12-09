const mongoose = require('mongoose');
const { ApiError } = require('./errorMiddleware');
const { stripMongoOperators } = require('../utils/sanitize');

const sanitizeRequest = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = stripMongoOperators(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = stripMongoOperators(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = stripMongoOperators(req.params);
  }
  return next();
};

const getAllowedOrigins = () =>
  (process.env.CORS_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

const verifyCsrfOrigin = (req, res, next) => {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return next();
  }

  const originHeader = req.headers.origin;
  const refererHeader = req.headers.referer;
  const allowed = getAllowedOrigins();

  if (originHeader) {
    if (!allowed.includes(originHeader)) {
      return next(new ApiError(403, 'Cross-origin state-changing request rejected'));
    }
    return next();
  }

  if (refererHeader) {
    try {
      const refOrigin = new URL(refererHeader).origin;
      if (!allowed.includes(refOrigin)) {
        return next(new ApiError(403, 'Invalid request referer origin'));
      }
    } catch {
      return next(new ApiError(403, 'Invalid request referer'));
    }
  }

  return next();
};

const validateObjectId = (paramName = 'id') => (req, res, next) => {
  const value = req.params[paramName];
  if (!mongoose.Types.ObjectId.isValid(value)) {
    return next(new ApiError(400, 'Invalid resource identifier'));
  }
  return next();
};

module.exports = {
  sanitizeRequest,
  verifyCsrfOrigin,
  validateObjectId,
};
