const nodemailer = require('nodemailer');
const { ApiError } = require('../middleware/errorMiddleware');
const { logger } = require('../utils/logger');

let customTransport = null;
let cachedTransporter = null;
let cachedConfigKey = '';

const setTestTransport = (fn) => {
  customTransport = fn || null;
};

const isEmailConfigured = () => {
  if (customTransport) return true;
  return Boolean(process.env.MAIL_USER && process.env.MAIL_PASS);
};

const getTransporter = () => {
  const user = process.env.MAIL_USER || '';
  const pass = process.env.MAIL_PASS || '';
  const host = process.env.SMTP_HOST || '';
  const port = Number(process.env.SMTP_PORT || 587);
  const configKey = `${user}:${host}:${port}`;

  if (cachedTransporter && cachedConfigKey === configKey) {
    return cachedTransporter;
  }

  cachedConfigKey = configKey;
  if (host) {
    cachedTransporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  } else {
    cachedTransporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });
  }

  return cachedTransporter;
};

const sendEmail = async ({ to, subject, text, html }) => {
  if (customTransport) {
    return customTransport({ to, subject, text, html });
  }

  if (!isEmailConfigured()) {
    throw new ApiError(
      503,
      'Gmail SMTP is not configured. Set MAIL_USER and MAIL_PASS (Gmail App Password) in backend environment variables to send verification OTPs.'
    );
  }

  const transporter = getTransporter();
  const fromAddress = process.env.MAIL_FROM || `KBS School Admin <${process.env.MAIL_USER}>`;

  try {
    const info = await transporter.sendMail({
      from: fromAddress,
      to,
      subject,
      text,
      html,
    });
    logger.info('verification_email_sent', { to, subject, messageId: info.messageId });
    return info;
  } catch (err) {
    logger.error('verification_email_failed', { to, subject, error: err.message });
    throw new ApiError(502, `Failed to send verification email: ${err.message}`);
  }
};

const sendOtpEmail = async ({ to, otp, actionTitle, description }) => {
  const subject = `KBS Admin Verification Code: ${actionTitle}`;
  const text = [
    `KBS Public School Administration`,
    ``,
    `${description}`,
    ``,
    `Your verification OTP is: ${otp}`,
    `This code expires in 10 minutes. Do not share this code with anyone.`,
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; background: #ffffff;">
      <h2 style="margin: 0 0 8px; color: #1e3a8a; font-size: 18px;">KBS Public School Administration</h2>
      <p style="margin: 0 0 16px; color: #475569; font-size: 14px; line-height: 1.5;">${description}</p>
      <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 16px; text-align: center; margin-bottom: 16px;">
        <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #64748b; margin-bottom: 6px;">Verification OTP</div>
        <div style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #0f172a;">${otp}</div>
      </div>
      <p style="margin: 0; color: #64748b; font-size: 12px;">This code expires in 10 minutes. If you did not request this action, ignore this email and change your password immediately.</p>
    </div>
  `;

  return sendEmail({ to, subject, text, html });
};

module.exports = {
  isEmailConfigured,
  setTestTransport,
  sendEmail,
  sendOtpEmail,
};
