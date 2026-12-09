const User = require('../models/User');
const { ApiError } = require('../middleware/errorMiddleware');
const { signAuthToken } = require('../middleware/authMiddleware');

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  lastLoginAt: user.lastLoginAt,
});

const authenticateUser = async (email, password) => {
  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required');
  }

  const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select(
    '+passwordHash +failedLoginAttempts +lockUntil'
  );

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.lockUntil && user.lockUntil > new Date()) {
    throw new ApiError(
      429,
      'Account temporarily locked due to repeated failed login attempts. Try again in 15 minutes.'
    );
  }

  const isValidPassword = await user.comparePassword(String(password));
  if (!isValidPassword) {
    const attempts = (user.failedLoginAttempts || 0) + 1;
    user.failedLoginAttempts = attempts;
    if (attempts >= MAX_FAILED_ATTEMPTS) {
      user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
    }
    await user.save();
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'This account has been deactivated');
  }

  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  user.lastLoginAt = new Date();
  await user.save();

  const token = signAuthToken(user);
  return { user, token, profile: sanitizeUser(user) };
};

const revokeAllUserSessions = async (user) => {
  user.tokenVersion += 1;
  await user.save();
};

const updateUserPassword = async (userId, currentPassword, newPassword) => {
  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Current password and new password are required');
  }

  const nextPass = String(newPassword);
  if (nextPass.length < 8 || !/[a-zA-Z]/.test(nextPass) || !/[0-9!@#$%^&*]/.test(nextPass)) {
    throw new ApiError(
      400,
      'New password must be at least 8 characters and include letters and a number or symbol'
    );
  }

  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const isMatch = await user.comparePassword(String(currentPassword));
  if (!isMatch) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  user.passwordHash = await User.hashPassword(nextPass);
  user.tokenVersion += 1;
  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  await user.save();

  const token = signAuthToken(user);
  return { user, token };
};

module.exports = {
  sanitizeUser,
  authenticateUser,
  revokeAllUserSessions,
  updateUserPassword,
};
