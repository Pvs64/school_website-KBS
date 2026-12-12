const crypto = require('crypto');
const User = require('../models/User');
const { ApiError } = require('../middleware/errorMiddleware');
const { signAuthToken } = require('../middleware/authMiddleware');
const cacheService = require('./cacheService');
const emailService = require('./emailService');
const { sanitizeString } = require('../utils/sanitize');

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;
const OTP_TTL_SECONDS = 10 * 60;
const MAX_OTP_ATTEMPTS = 5;

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  lastLoginAt: user.lastLoginAt,
});

const validatePasswordFormat = (password) => {
  const nextPass = String(password || '');
  if (nextPass.length < 8 || !/[a-zA-Z]/.test(nextPass) || !/[0-9!@#$%^&*]/.test(nextPass)) {
    throw new ApiError(
      400,
      'Password must be at least 8 characters and include letters and a number or symbol'
    );
  }
  return nextPass;
};

const generateOtp = () => String(crypto.randomInt(100000, 1000000));

const hashOtp = (otp, scope) => {
  const secret = process.env.JWT_SECRET || 'kbs-otp-fallback-secret';
  return crypto.createHmac('sha256', secret).update(`${scope}:${String(otp).trim()}`).digest('hex');
};

const safeHashEqual = (a, b) => {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
};

const otpCacheKey = (userId, action) => `otp:${userId}:${action}`;

const getCurrentGmailRecipients = (adminEmail, excludeEmail = '') => {
  const list = [adminEmail, process.env.MAIL_USER]
    .filter(Boolean)
    .map((e) => String(e).trim().toLowerCase())
    .filter((e) => e && e !== excludeEmail.toLowerCase());
  return [...new Set(list)];
};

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

const requestVerificationOtp = async (userId, { action, currentPassword, newPassword, newEmail, name, email, password } = {}) => {
  if (!['change_password', 'change_email', 'add_admin'].includes(action)) {
    throw new ApiError(400, 'Unsupported OTP verification action');
  }

  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw new ApiError(404, 'User not found');

  const key = otpCacheKey(user._id, action);

  if (action === 'change_password') {
    if (!currentPassword || !newPassword) {
      throw new ApiError(400, 'Current password and new password are required');
    }
    const isMatch = await user.comparePassword(String(currentPassword));
    if (!isMatch) {
      throw new ApiError(401, 'Current password is incorrect');
    }
    validatePasswordFormat(newPassword);

    const currentOtp = generateOtp();
    const recipients = getCurrentGmailRecipients(user.email);
    await Promise.all(
      recipients.map((to) =>
        emailService.sendOtpEmail({
          to,
          otp: currentOtp,
          actionTitle: 'Confirm Password Change',
          description: `A request was made to change the password for administrator account (${user.email}).`,
        })
      )
    );

    await cacheService.set(
      key,
      {
        action,
        currentOtpHash: hashOtp(currentOtp, `${key}:cur`),
        attempts: 0,
      },
      OTP_TTL_SECONDS
    );

    return {
      sentToCurrent: recipients,
      expiresInSeconds: OTP_TTL_SECONDS,
    };
  }

  if (action === 'change_email') {
    const targetEmail = sanitizeString(newEmail || '', 120).toLowerCase();
    if (!currentPassword || !targetEmail) {
      throw new ApiError(400, 'Current password and new email are required');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
      throw new ApiError(400, 'Please enter a valid new email address');
    }
    if (targetEmail === user.email.toLowerCase()) {
      throw new ApiError(400, 'New email must be different from your current email');
    }
    const isMatch = await user.comparePassword(String(currentPassword));
    if (!isMatch) {
      throw new ApiError(401, 'Current password is incorrect');
    }
    const existingOwner = await User.exists({ email: targetEmail, _id: { $ne: user._id } });
    if (existingOwner) {
      throw new ApiError(409, 'This email address is already associated with another account');
    }

    const currentOtp = generateOtp();
    const newOtp = generateOtp();
    const currentRecipients = getCurrentGmailRecipients(user.email, targetEmail);

    await Promise.all([
      ...currentRecipients.map((to) =>
        emailService.sendOtpEmail({
          to,
          otp: currentOtp,
          actionTitle: 'Authorize Email Change (Current Email)',
          description: `Confirm changing your admin login email from ${user.email} to ${targetEmail}. Enter this code as Current Gmail OTP.`,
        })
      ),
      emailService.sendOtpEmail({
        to: targetEmail,
        otp: newOtp,
        actionTitle: 'Verify New Admin Email',
        description: `Enter this code as New Email OTP to confirm ownership of ${targetEmail} for KBS School Admin Portal.`,
      }),
    ]);

    await cacheService.set(
      key,
      {
        action,
        targetEmail,
        currentOtpHash: hashOtp(currentOtp, `${key}:cur`),
        newOtpHash: hashOtp(newOtp, `${key}:new`),
        attempts: 0,
      },
      OTP_TTL_SECONDS
    );

    return {
      sentToCurrent: currentRecipients,
      sentToNew: targetEmail,
      expiresInSeconds: OTP_TTL_SECONDS,
    };
  }

  // action === 'add_admin'
  const cleanName = sanitizeString(name || '', 100);
  const targetEmail = sanitizeString(email || '', 120).toLowerCase();
  if (!cleanName || !targetEmail || !password) {
    throw new ApiError(400, 'Admin name, email, and password are required');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
    throw new ApiError(400, 'Please enter a valid email address');
  }
  validatePasswordFormat(password);

  const duplicate = await User.exists({ email: targetEmail });
  if (duplicate) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const currentOtp = generateOtp();
  const newOtp = generateOtp();
  const currentRecipients = getCurrentGmailRecipients(user.email, targetEmail);

  await Promise.all([
    ...currentRecipients.map((to) =>
      emailService.sendOtpEmail({
        to,
        otp: currentOtp,
        actionTitle: 'Authorize New Admin Account',
        description: `Confirm adding "${cleanName}" (${targetEmail}) as a KBS School administrator. Enter this code as Your Gmail OTP.`,
      })
    ),
    emailService.sendOtpEmail({
      to: targetEmail,
      otp: newOtp,
      actionTitle: 'Verify New Admin Email',
      description: `You have been invited as an administrator (${cleanName}) for KBS School. Provide this code as New Email OTP to complete verification.`,
    }),
  ]);

  await cacheService.set(
    key,
    {
      action,
      targetEmail,
      currentOtpHash: hashOtp(currentOtp, `${key}:cur`),
      newOtpHash: hashOtp(newOtp, `${key}:new`),
      attempts: 0,
    },
    OTP_TTL_SECONDS
  );

  return {
    sentToCurrent: currentRecipients,
    sentToNew: targetEmail,
    expiresInSeconds: OTP_TTL_SECONDS,
  };
};

const verifyAndConsumeOtp = async (userId, action, { currentOtp, newOtp, targetEmail } = {}) => {
  const key = otpCacheKey(userId, action);
  const record = await cacheService.get(key);
  if (!record) {
    throw new ApiError(400, 'Verification OTP expired or not requested. Please request a new OTP.');
  }

  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    await cacheService.del(key);
    throw new ApiError(429, 'Too many incorrect OTP attempts. Please request a new OTP.');
  }

  if (record.targetEmail && targetEmail && record.targetEmail !== targetEmail.toLowerCase()) {
    throw new ApiError(400, 'Email does not match the address that was sent the OTP.');
  }

  const curOk = safeHashEqual(hashOtp(currentOtp || '', `${key}:cur`), record.currentOtpHash);
  const newOk = record.newOtpHash
    ? safeHashEqual(hashOtp(newOtp || '', `${key}:new`), record.newOtpHash)
    : true;

  if (!curOk || !newOk) {
    record.attempts += 1;
    await cacheService.set(key, record, OTP_TTL_SECONDS);
    throw new ApiError(
      401,
      record.newOtpHash
        ? 'Invalid verification OTP(s). Check both your Gmail and the new email.'
        : 'Invalid verification OTP. Please check your Gmail.'
    );
  }

  await cacheService.del(key);
};

const updateUserPassword = async (userId, currentPassword, newPassword, otp) => {
  if (!currentPassword || !newPassword || !otp) {
    throw new ApiError(400, 'Current password, new password, and Gmail OTP are required');
  }

  const nextPass = validatePasswordFormat(newPassword);

  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const isMatch = await user.comparePassword(String(currentPassword));
  if (!isMatch) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  await verifyAndConsumeOtp(user._id, 'change_password', { currentOtp: otp });

  user.passwordHash = await User.hashPassword(nextPass);
  user.tokenVersion += 1;
  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  await user.save();

  const token = signAuthToken(user);
  return { user, token };
};

const updateUserEmail = async (userId, { currentPassword, newEmail, currentOtp, newOtp }) => {
  const cleanEmail = sanitizeString(newEmail || '', 120).toLowerCase();
  if (!currentPassword || !cleanEmail || !currentOtp || !newOtp) {
    throw new ApiError(400, 'Current password, new email, and both OTPs are required');
  }

  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw new ApiError(404, 'User not found');

  const isMatch = await user.comparePassword(String(currentPassword));
  if (!isMatch) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  const duplicate = await User.exists({ email: cleanEmail, _id: { $ne: user._id } });
  if (duplicate) {
    throw new ApiError(409, 'This email address is already associated with another account');
  }

  await verifyAndConsumeOtp(user._id, 'change_email', {
    currentOtp,
    newOtp,
    targetEmail: cleanEmail,
  });

  user.email = cleanEmail;
  user.tokenVersion += 1;
  await user.save();

  const token = signAuthToken(user);
  return { user, token, profile: sanitizeUser(user) };
};

const listAdmins = async () => {
  const users = await User.find({ role: 'admin' })
    .select('name email role isActive lastLoginAt createdAt')
    .sort({ createdAt: 1 })
    .lean();
  return users.map((u) => ({
    id: u._id,
    name: u.name,
    email: u.email,
    role: u.role,
    isActive: u.isActive,
    lastLoginAt: u.lastLoginAt,
    createdAt: u.createdAt,
  }));
};

const createAdminWithOtp = async (actingUserId, { name, email, password, currentOtp, newOtp }) => {
  const cleanName = sanitizeString(name || '', 100);
  const cleanEmail = sanitizeString(email || '', 120).toLowerCase();
  if (!cleanName || !cleanEmail || !password || !currentOtp || !newOtp) {
    throw new ApiError(400, 'Name, email, password, and both verification OTPs are required');
  }
  const cleanPass = validatePasswordFormat(password);

  const duplicate = await User.exists({ email: cleanEmail });
  if (duplicate) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  await verifyAndConsumeOtp(actingUserId, 'add_admin', {
    currentOtp,
    newOtp,
    targetEmail: cleanEmail,
  });

  const passwordHash = await User.hashPassword(cleanPass);
  const created = await User.create({
    name: cleanName,
    email: cleanEmail,
    passwordHash,
    role: 'admin',
    isActive: true,
  });

  return sanitizeUser(created);
};

module.exports = {
  sanitizeUser,
  authenticateUser,
  revokeAllUserSessions,
  requestVerificationOtp,
  updateUserPassword,
  updateUserEmail,
  listAdmins,
  createAdminWithOtp,
};
