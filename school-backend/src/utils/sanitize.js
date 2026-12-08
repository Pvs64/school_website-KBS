const slugify = (text = '') => {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;
};

const sanitizeString = (value, maxLength = 5000) => {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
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
  sanitizeString,
  parseStringArray,
  escapeRegex,
  escapeCsvCell,
};
