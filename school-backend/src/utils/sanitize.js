const slugify = (text = '') => {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;
};

const EMOJI_REGEX = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|[\u2600-\u27BF]|\uFE0F|\u200D)/gu;

const stripEmojis = (value = '') => {
  if (typeof value !== 'string') return '';
  return value.replace(EMOJI_REGEX, '').replace(/[ \t]{2,}/g, ' ').trim();
};

const sanitizeString = (value, maxLength = 5000) => {
  if (typeof value !== 'string') return '';
  return stripEmojis(
    value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
  ).slice(0, maxLength);
};

const sanitizeUrl = (value, maxLength = 1000) => {
  const str = sanitizeString(String(value || ''), maxLength);
  if (!str) return '';
  if (str.startsWith('/')) return str;
  try {
    const parsed = new URL(str);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return str;
    }
  } catch {
    return '';
  }
  return '';
};

const stripMongoOperators = (input) => {
  if (Array.isArray(input)) {
    return input.map(stripMongoOperators);
  }
  if (input && typeof input === 'object' && !(input instanceof Date)) {
    const cleaned = {};
    for (const [key, val] of Object.entries(input)) {
      if (
        key.startsWith('$') ||
        key.includes('.') ||
        key === '__proto__' ||
        key === 'constructor' ||
        key === 'prototype'
      ) {
        continue;
      }
      cleaned[key] = stripMongoOperators(val);
    }
    return cleaned;
  }
  return input;
};

const parseStringArray = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeString(String(item), 200)).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => sanitizeString(item, 200))
      .filter(Boolean);
  }
  return [];
};

const escapeRegex = (str = '') => {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

const escapeCsvCell = (value) => {
  const str = value == null ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
};

module.exports = {
  slugify,
  stripEmojis,
  sanitizeString,
  sanitizeUrl,
  stripMongoOperators,
  parseStringArray,
  escapeRegex,
  escapeCsvCell,
};
