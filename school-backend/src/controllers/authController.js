const User = require('../models/User');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');
const {
  COOKIE_NAME,
  signAuthToken,
  getCookieOptions,
} = require('../middleware/authMiddleware');
const { logActivity } = require('../utils/activityLogger');

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  lastLoginAt: user.lastLoginAt,
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required');
  }

  const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select(
    '+passwordHash'
  );

  if (!user || !(await user.comparePassword(String(password)))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'This account has been deactivated');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signAuthToken(user);
  res.cookie(COOKIE_NAME, token, getCookieOptions());

  await logActivity({
    req,
    admin: user,
    action: 'LOGIN',
    resource: 'Auth',
    resourceId: user._id,
    summary: `Logged in (${user.email})`,
  });

  res.json({
    success: true,
    message: 'Login successful',
    user: sanitizeUser(user),
  });
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie(COOKIE_NAME, { ...getCookieOptions(), maxAge: 0 });
  if (req.user) {
    await logActivity({
      req,
      action: 'LOGOUT',
      resource: 'Auth',
      resourceId: req.user._id,
      summary: `Logged out (${req.user.email})`,
    });
  }
  res.json({ success: true, message: 'Logged out successfully' });
});

const logoutAll = asyncHandler(async (req, res) => {
  req.user.tokenVersion += 1;
  await req.user.save();
  res.clearCookie(COOKIE_NAME, { ...getCookieOptions(), maxAge: 0 });

  await logActivity({
    req,
    action: 'LOGOUT',
    resource: 'Auth',
    resourceId: req.user._id,
    summary: `Invalidated all active sessions for ${req.user.email}`,
  });

  res.json({
    success: true,
    message: 'Logged out from all sessions successfully',
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: sanitizeUser(req.user),
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Current password and new password are required');
  }

  if (String(newPassword).length < 8) {
    throw new ApiError(400, 'New password must be at least 8 characters long');
  }

  const user = await User.findById(req.user._id).select('+passwordHash');
  const isMatch = await user.comparePassword(String(currentPassword));
  if (!isMatch) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  user.passwordHash = await User.hashPassword(String(newPassword));
  user.tokenVersion += 1;
  await user.save();

  const newToken = signAuthToken(user);
  res.cookie(COOKIE_NAME, newToken, getCookieOptions());

  await logActivity({
    req,
    admin: user,
    action: 'PASSWORD_CHANGE',
    resource: 'Auth',
    resourceId: user._id,
    summary: `Changed password for ${user.email}`,
  });

  res.json({
    success: true,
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
