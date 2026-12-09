const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ApiError } = require('./errorMiddleware');

const COOKIE_NAME = process.env.COOKIE_NAME || 'kbs_admin_token';

const JWT_ISSUER = 'kbs-school-cms';
const JWT_AUDIENCE = 'kbs-admin';

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is required');
  }
  return process.env.JWT_SECRET;
};

const verifyJwtToken = (token) =>
  jwt.verify(token, getJwtSecret(), {
    algorithms: ['HS256'],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });

const extractToken = (req) => {
  if (req.cookies && req.cookies[COOKIE_NAME]) {
    return req.cookies[COOKIE_NAME];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  return null;
};

const requireAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return next(new ApiError(401, 'Authentication required'));
    }

    const decoded = verifyJwtToken(token);
    const user = await User.findById(decoded.sub);

    if (!user || !user.isActive) {
      return next(new ApiError(401, 'Account is inactive or no longer exists'));
    }

    if (decoded.tokenVersion !== user.tokenVersion) {
      return next(new ApiError(401, 'Session has expired. Please log in again'));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(new ApiError(401, 'Invalid or expired authentication session'));
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) return next();

    const decoded = verifyJwtToken(token);
    const user = await User.findById(decoded.sub);
    if (user && user.isActive && decoded.tokenVersion === user.tokenVersion) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional token on public routes
  }
  return next();
};

const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required'));
  }
  if (!allowedRoles.includes(req.user.role)) {
    return next(new ApiError(403, 'Administrator privileges required'));
  }
  return next();
};

const requireAdmin = requireRole('admin');

const signAuthToken = (user) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      tokenVersion: user.tokenVersion,
    },
    getJwtSecret(),
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      algorithm: 'HS256',
    }
  );
};

const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  const sameSite = process.env.COOKIE_SAME_SITE || (isProd ? 'none' : 'lax');
  return {
    httpOnly: true,
    secure: isProd || sameSite === 'none',
    sameSite,
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  };
};

module.exports = {
  COOKIE_NAME,
  requireAuth,
  optionalAuth,
  requireRole,
  requireAdmin,
  signAuthToken,
  getCookieOptions,
};
