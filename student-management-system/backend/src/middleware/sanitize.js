/**
 * Prevents NoSQL operator injection and prototype pollution by removing keys
 * that start with "$", contain ".", or target the object prototype.
 */
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function clean(value) {
  if (Array.isArray(value)) {
    value.forEach(clean);
  } else if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.') || FORBIDDEN_KEYS.has(key)) {
        delete value[key];
      } else {
        clean(value[key]);
      }
    }
  }
}

module.exports = function sanitize(req, res, next) {
  clean(req.body);
  clean(req.params);
  clean(req.query);
  next();
};
