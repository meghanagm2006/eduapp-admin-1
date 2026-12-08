/**
 * Runs express-validator rule chains and returns a 400 response
 * with field-level messages if any rule fails.
 */
const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

const validate = (rules) => [
  ...rules,
  (req, res, next) => {
    const result = validationResult(req);
    if (result.isEmpty()) return next();

    // Keep only the first error per field
    const seen = new Set();
    const details = [];
    for (const err of result.array()) {
      const field = err.path || err.param || 'body';
      if (seen.has(field)) continue;
      seen.add(field);
      details.push({ field, message: err.msg });
    }

    return next(ApiError.badRequest('Validation failed', details));
  },
];

module.exports = validate;
