const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const User = require('../../src/models/User');
const cacheService = require('../../src/services/cacheService');
const emailService = require('../../src/services/emailService');
const authService = require('../../src/services/authService');

describe('Dual-email OTP verification for admin account mutations', () => {
  const sentEmails = [];
  let origFindById;
  let origExists;
  let origCreate;
  let origHashPassword;
  let fakeUser;

  const extractOtp = (text) => {
    const match = String(text || '').match(/\b(\d{6})\b/);
    return match ? match[1] : null;
  };

  beforeEach(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-jwt-secret-key-min-32-chars';
    await cacheService.flushAll();
    sentEmails.length = 0;

    emailService.setTestTransport(async (msg) => {
      sentEmails.push(msg);
      return { messageId: `mock-${sentEmails.length}` };
    });

    fakeUser = {
      _id: '660000000000000000000099',
      name: 'Amit Singh',
      email: 'admin.primary@gmail.com',
      role: 'admin',
      isActive: true,
      tokenVersion: 1,
      failedLoginAttempts: 0,
      lockUntil: null,
      passwordHash: 'hashed-current',
      async comparePassword(candidate) {
        return candidate === 'CurrentPass1!';
      },
      async save() {
        return this;
      },
    };

    origFindById = User.findById;
    origExists = User.exists;
    origCreate = User.create;
    origHashPassword = User.hashPassword;

    User.findById = () => ({
      select: async () => fakeUser,
    });
    User.exists = async () => false;
    User.hashPassword = async (p) => `hashed:${p}`;
    User.create = async (doc) => ({ _id: '660000000000000000000100', ...doc });
  });

  afterEach(() => {
    emailService.setTestTransport(null);
    User.findById = origFindById;
    User.exists = origExists;
    User.create = origCreate;
    User.hashPassword = origHashPassword;
  });

  it('requires valid Gmail OTP before updating password and prevents OTP reuse', async () => {
    await authService.requestVerificationOtp(fakeUser._id, {
      action: 'change_password',
      currentPassword: 'CurrentPass1!',
      newPassword: 'UpdatedPass2!',
    });

    assert.ok(sentEmails.some((m) => m.to === 'admin.primary@gmail.com'));
    const otp = extractOtp(sentEmails.find((m) => m.to === 'admin.primary@gmail.com').text);
    assert.ok(otp);

    await assert.rejects(
      () => authService.updateUserPassword(fakeUser._id, 'CurrentPass1!', 'UpdatedPass2!', '000000'),
      { statusCode: 401 }
    );

    await authService.updateUserPassword(fakeUser._id, 'CurrentPass1!', 'UpdatedPass2!', otp);
    assert.equal(fakeUser.passwordHash, 'hashed:UpdatedPass2!');
    assert.equal(fakeUser.tokenVersion, 2);

    await assert.rejects(
      () => authService.updateUserPassword(fakeUser._id, 'CurrentPass1!', 'UpdatedPass3!', otp),
      { statusCode: 400 }
    );
  });

  it('sends separate OTPs to current Gmail and new email for email change', async () => {
    await authService.requestVerificationOtp(fakeUser._id, {
      action: 'change_email',
      currentPassword: 'CurrentPass1!',
      newEmail: 'new.school.admin@gmail.com',
    });

    const curMsg = sentEmails.find((m) => m.to === 'admin.primary@gmail.com');
    const newMsg = sentEmails.find((m) => m.to === 'new.school.admin@gmail.com');
    assert.ok(curMsg && newMsg);

    const curOtp = extractOtp(curMsg.text);
    const newOtp = extractOtp(newMsg.text);
    assert.ok(curOtp && newOtp);

    // Reject swapped OTPs
    await assert.rejects(
      () =>
        authService.updateUserEmail(fakeUser._id, {
          currentPassword: 'CurrentPass1!',
          newEmail: 'new.school.admin@gmail.com',
          currentOtp: newOtp === curOtp ? '999999' : newOtp,
          newOtp: curOtp,
        }),
      { statusCode: 401 }
    );

    const updated = await authService.updateUserEmail(fakeUser._id, {
      currentPassword: 'CurrentPass1!',
      newEmail: 'new.school.admin@gmail.com',
      currentOtp: curOtp,
      newOtp,
    });
    assert.equal(updated.profile.email, 'new.school.admin@gmail.com');
  });

  it('sends dual OTPs when adding new admin and locks out after 5 invalid attempts', async () => {
    await authService.requestVerificationOtp(fakeUser._id, {
      action: 'add_admin',
      name: 'Vice Principal',
      email: 'vp@gmail.com',
      password: 'VpStrongPass1!',
    });

    const curMsg = sentEmails.find((m) => m.to === 'admin.primary@gmail.com');
    const newMsg = sentEmails.find((m) => m.to === 'vp@gmail.com');
    assert.ok(curMsg && newMsg);

    const curOtp = extractOtp(curMsg.text);
    const newOtp = extractOtp(newMsg.text);

    const created = await authService.createAdminWithOtp(fakeUser._id, {
      name: 'Vice Principal',
      email: 'vp@gmail.com',
      password: 'VpStrongPass1!',
      currentOtp: curOtp,
      newOtp,
    });
    assert.equal(created.email, 'vp@gmail.com');
    assert.equal(created.role, 'admin');

    // Re-request and test 5-attempt brute-force lockout
    sentEmails.length = 0;
    await authService.requestVerificationOtp(fakeUser._id, {
      action: 'add_admin',
      name: 'Third Admin',
      email: 'third@gmail.com',
      password: 'ThirdStrong1!',
    });

    for (let i = 0; i < 5; i += 1) {
      await assert.rejects(
        () =>
          authService.createAdminWithOtp(fakeUser._id, {
            name: 'Third Admin',
            email: 'third@gmail.com',
            password: 'ThirdStrong1!',
            currentOtp: '111111',
            newOtp: '222222',
          }),
        { statusCode: 401 }
      );
    }

    await assert.rejects(
      () =>
        authService.createAdminWithOtp(fakeUser._id, {
          name: 'Third Admin',
          email: 'third@gmail.com',
          password: 'ThirdStrong1!',
          currentOtp: '111111',
          newOtp: '222222',
        }),
      { statusCode: 429 }
    );
  });
});
