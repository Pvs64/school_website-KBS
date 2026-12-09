const authService = require('../services/authService');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { COOKIE_NAME, getCookieOptions } = require('../middleware/authMiddleware');
const { sendSuccess } = require('../utils/apiResponse');
const { logActivity } = require('../utils/activityLogger');

const getClearCookieOptions = () => {
  const opts = getCookieOptions();
  delete opts.maxAge;
  return opts;
};

const login = asyncHandler(async (req, res) => {
  const { user, token, profile } = await authService.authenticateUser(
    req.body.email,
    req.body.password
  );

  res.cookie(COOKIE_NAME, token, getCookieOptions());

  await logActivity({
    req,
    admin: user,
    action: 'LOGIN',
    resource: 'Auth',
    resourceId: user._id,
    summary: `Logged in (${user.email})`,
  });

  return sendSuccess(res, undefined, {
    message: 'Login successful',
    meta: { user: profile },
  });
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie(COOKIE_NAME, getClearCookieOptions());
  if (req.user) {
    await logActivity({
      req,
      action: 'LOGOUT',
      resource: 'Auth',
      resourceId: req.user._id,
      summary: `Logged out (${req.user.email})`,
    });
  }
  return sendSuccess(res, undefined, { message: 'Logged out successfully' });
});

const logoutAll = asyncHandler(async (req, res) => {
  await authService.revokeAllUserSessions(req.user);
  res.clearCookie(COOKIE_NAME, getClearCookieOptions());

  await logActivity({
    req,
    action: 'LOGOUT',
    resource: 'Auth',
    resourceId: req.user._id,
    summary: `Invalidated all active sessions for ${req.user.email}`,
  });

  return sendSuccess(res, undefined, {
    message: 'Logged out from all sessions successfully',
  });
});

const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, undefined, {
    meta: { user: authService.sanitizeUser(req.user) },
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { user, token } = await authService.updateUserPassword(
    req.user._id,
    req.body.currentPassword,
    req.body.newPassword
  );

  res.cookie(COOKIE_NAME, token, getCookieOptions());

  await logActivity({
    req,
    admin: user,
    action: 'PASSWORD_CHANGE',
    resource: 'Auth',
    resourceId: user._id,
    summary: `Changed password for ${user.email}`,
  });

  return sendSuccess(res, undefined, {
    message: 'Password updated successfully. All older sessions have been signed out.',
  });
});

module.exports = {
  login,
  logout,
  logoutAll,
  getMe,
  changePassword,
};
