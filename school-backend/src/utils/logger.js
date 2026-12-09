const crypto = require('crypto');

const LOG_LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };
const REDACT_KEYS = new Set([
  'password',
  'passwordhash',
  'newpassword',
  'currentpassword',
  'token',
  'jwt',
  'secret',
  'authorization',
  'cookie',
  'mongodb_uri',
]);

const redactObject = (value, depth = 0) => {
  if (depth > 4 || value === null || value === undefined) return value;
  if (typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.slice(0, 20).map((item) => redactObject(item, depth + 1));

  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (REDACT_KEYS.has(k.toLowerCase())) {
      out[k] = '[REDACTED]';
    } else {
      out[k] = redactObject(v, depth + 1);
    }
  }
  return out;
};

const getActiveLevel = () => {
  const configured = String(process.env.LOG_LEVEL || 'info').toLowerCase();
  if (configured === 'silent') return -1;
  return LOG_LEVELS[configured] ?? LOG_LEVELS.info;
};

const writeLog = (level, message, meta = {}) => {
  const threshold = getActiveLevel();
  if ((LOG_LEVELS[level] ?? 99) > threshold) return;

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...redactObject(meta),
  };

  const line = JSON.stringify(entry);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.log(line);
  }
};

const logger = {
  error: (msg, meta) => writeLog('error', msg, meta),
  warn: (msg, meta) => writeLog('warn', msg, meta),
  info: (msg, meta) => writeLog('info', msg, meta),
  debug: (msg, meta) => writeLog('debug', msg, meta),
};

const requestLogger = (req, res, next) => {
  const requestId = req.get('X-Request-Id') || crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const durationMs = Number((Number(process.hrtime.bigint() - start) / 1e6).toFixed(2));
    const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
    writeLog(level, 'http_request', {
      requestId,
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs,
      cache: res.getHeader('X-Cache') || undefined,
      userId: req.user?._id ? req.user._id.toString() : undefined,
    });
  });

  next();
};

module.exports = {
  logger,
  requestLogger,
  redactObject,
};
