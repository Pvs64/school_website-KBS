const express = require('express');
const {
  login,
  logout,
  logoutAll,
  getMe,
  changePassword,
} = require('../controllers/authController');
const { requireAuth } = require('../middleware/authMiddleware');
const { loginLimiter } = require('../middleware/rateLimiters');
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
  '/change-password',
  requireAuth,
  requireFields(['currentPassword', 'newPassword']),
  validatePasswordStrength('newPassword'),
  changePassword
);

module.exports = router;
