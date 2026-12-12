const rateLimit = require('express-rate-limit');

const createLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: message },
  });

const loginLimiter = createLimiter(
  15 * 60 * 1000,
  10,
  'Too many login attempts. Please try again after 15 minutes.'
);

const contactLimiter = createLimiter(
  15 * 60 * 1000,
  15,
  'Too many contact submissions. Please wait a few minutes before trying again.'
);

const admissionLimiter = createLimiter(
  15 * 60 * 1000,
  15,
  'Too many admission submissions. Please wait before trying again.'
);

const apiLimiter = createLimiter(
  15 * 60 * 1000,
  500,
  'Too many requests. Please slow down.'
);

const otpLimiter = createLimiter(
  15 * 60 * 1000,
  12,
  'Too many OTP verification requests. Please try again after 15 minutes.'
);

module.exports = {
  loginLimiter,
  otpLimiter,
  contactLimiter,
  admissionLimiter,
  apiLimiter,
};
