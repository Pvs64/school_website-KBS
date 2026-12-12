const express = require('express');
const {
  login,
  logout,
  logoutAll,
  getMe,
  requestOtp,
  changePassword,
  changeEmail,
  getAdmins,
  createAdmin,
} = require('../controllers/authController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');
const { loginLimiter, otpLimiter } = require('../middleware/rateLimiters');
const {
  requireFields,
  validateEmailField,
  validatePasswordStrength,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/login',
  loginLimiter,
  requireFields(['email', 'password']),
  validateEmailField('email', { required: true }),
  login
);
router.post('/logout', requireAuth, logout);
router.post('/logout-all', requireAuth, logoutAll);
router.get('/me', requireAuth, getMe);
router.post(
  '/request-otp',
  requireAuth,
  requireAdmin,
  otpLimiter,
  requireFields(['action']),
  requestOtp
);
router.post(
  '/change-password',
  requireAuth,
  requireAdmin,
  requireFields(['currentPassword', 'newPassword', 'otp']),
  validatePasswordStrength('newPassword'),
  changePassword
);
router.post(
  '/change-email',
  requireAuth,
  requireAdmin,
  requireFields(['currentPassword', 'newEmail', 'currentOtp', 'newOtp']),
  validateEmailField('newEmail', { required: true }),
  changeEmail
);
router.get('/admins', requireAuth, requireAdmin, getAdmins);
router.post(
  '/admins',
  requireAuth,
  requireAdmin,
  requireFields(['name', 'email', 'password', 'currentOtp', 'newOtp']),
  validateEmailField('email', { required: true }),
  validatePasswordStrength('password'),
  createAdmin
);

module.exports = router;
