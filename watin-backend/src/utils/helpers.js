const crypto = require('crypto');

// Escape user input before using it inside a RegExp
exports.escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Make a URL slug from an English name (Arabic names fall back to a random suffix)
exports.slugify = (text) => {
  const base = String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'item-' + crypto.randomBytes(3).toString('hex');
};

// multipart/form-data sends objects as strings; accept either a JSON string in `data`
// (recommended with FormData) or a normal JSON body.
exports.parseBody = (req) => {
  if (req.body && typeof req.body.data === 'string') {
    try {
      return JSON.parse(req.body.data);
    } catch {
      const AppError = require('./AppError');
      throw new AppError('Field "data" must be valid JSON', 422);
    }
  }
  return { ...req.body };
};

exports.toInt = (v, def, min = 1, max = 100) => {
  const n = parseInt(v, 10);
  if (Number.isNaN(n)) return def;
  return Math.min(Math.max(n, min), max);
};