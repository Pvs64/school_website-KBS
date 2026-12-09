const { logger } = require('./logger');

const RECENT_MAX = 25;
const recentErrors = [];
let totalExceptions = 0;

const recordError = (payload) => {
  totalExceptions += 1;
  recentErrors.unshift(payload);
  if (recentErrors.length > RECENT_MAX) {
    recentErrors.pop();
  }
};

const postWebhook = async (payload) => {
  const webhookUrl = process.env.ERROR_WEBHOOK_URL;
  if (!webhookUrl) return;

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    // Do not throw from error reporting
  }
};

const captureException = (err, context = {}) => {
  const payload = {
    timestamp: new Date().toISOString(),
    name: err?.name || 'Error',
    message: err?.message || String(err),
    code: err?.code,
    statusCode: err?.statusCode,
    stack: process.env.NODE_ENV === 'production' ? undefined : err?.stack?.split('\n').slice(0, 5),
    context,
  };

  recordError(payload);
  logger.error('captured_exception', payload);
  postWebhook(payload);
  return payload;
};

const getMonitorStats = () => ({
  totalExceptions,
  recentCount: recentErrors.length,
  webhookConfigured: Boolean(process.env.ERROR_WEBHOOK_URL),
});

let handlersRegistered = false;
const registerProcessHandlers = () => {
  if (handlersRegistered) return;
  handlersRegistered = true;

  process.on('unhandledRejection', (reason) => {
    captureException(reason instanceof Error ? reason : new Error(String(reason)), {
      source: 'unhandledRejection',
    });
  });

  process.on('uncaughtException', (err) => {
    captureException(err, { source: 'uncaughtException' });
  });
};

module.exports = {
  captureException,
  getMonitorStats,
  registerProcessHandlers,
};
