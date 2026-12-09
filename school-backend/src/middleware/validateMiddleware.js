const mongoose = require('mongoose');
const { ApiError } = require('./errorMiddleware');

const requireFields = (fields = []) => (req, res, next) => {
  const missing = fields.filter((field) => {
    const val = req.body?.[field];
    return val === undefined || val === null || (typeof val === 'string' && !val.trim());
  });
  if (missing.length > 0) {
    return next(
      new ApiError(400, `Missing required field(s): ${missing.join(', ')}`, {
        code: 'VALIDATION_ERROR',
        details: { missing },
      })
    );
  }
  return next();
};

const validateEmailField = (field = 'email', { required = false } = {}) => (req, res, next) => {
  const raw = req.body?.[field];
  if (raw === undefined || raw === null || String(raw).trim() === '') {
    if (required) {
      return next(new ApiError(400, `${field} is required`, { code: 'VALIDATION_ERROR' }));
    }
    return next();
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(String(raw).trim())) {
    return next(new ApiError(400, `Invalid ${field} format`, { code: 'VALIDATION_ERROR' }));
  }
  return next();
};

const validateEnumField = (field, allowed = [], { optional = true } = {}) => (req, res, next) => {
  const raw = req.body?.[field];
  if (raw === undefined || raw === null || raw === '') {
    if (!optional) {
      return next(new ApiError(400, `${field} is required`, { code: 'VALIDATION_ERROR' }));
    }
    return next();
  }
  if (!allowed.includes(raw)) {
    return next(
      new ApiError(400, `Invalid ${field}. Allowed values: ${allowed.join(', ')}`, {
        code: 'VALIDATION_ERROR',
      })
    );
  }
  return next();
};

const validateObjectIdParam = (param = 'id') => (req, res, next) => {
  const val = req.params?.[param];
  if (!mongoose.Types.ObjectId.isValid(val)) {
    return next(new ApiError(400, 'Invalid resource identifier', { code: 'INVALID_ID' }));
  }
  return next();
};

const validatePaginationQuery = ({ maxLimit = 100 } = {}) => (req, res, next) => {
  if (req.query.page !== undefined) {
    const p = parseInt(req.query.page, 10);
    req.query.page = Number.isNaN(p) || p < 1 ? 1 : p;
  }
  if (req.query.limit !== undefined) {
    const l = parseInt(req.query.limit, 10);
    if (!Number.isNaN(l)) {
      req.query.limit = Math.min(maxLimit, Math.max(1, l));
    }
  }
  return next();
};

const validatePasswordStrength = (field = 'newPassword') => (req, res, next) => {
  const raw = String(req.body?.[field] || '');
  if (raw.length < 8 || !/[a-zA-Z]/.test(raw) || !/[0-9!@#$%^&*]/.test(raw)) {
    return next(
      new ApiError(
        400,
        'Password must be at least 8 characters and include letters and a number or symbol',
        { code: 'WEAK_PASSWORD' }
      )
    );
  }
  return next();
};

module.exports = {
  requireFields,
  validateEmailField,
  validateEnumField,
  validateObjectIdParam,
  validatePaginationQuery,
  validatePasswordStrength,
};
