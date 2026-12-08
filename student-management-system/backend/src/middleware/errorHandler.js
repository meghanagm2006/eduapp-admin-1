/**
 * Central error handler. Converts known errors (Mongoose, JWT, JSON parse,
 * duplicates) into consistent JSON responses with proper HTTP status codes:
 *
 * { "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }
 */
const { nodeEnv } = require('../config/env');

const FIELD_LABELS = {
  email: 'Email',
  rollNumber: 'Roll number',
};

// eslint-disable-next-line no-unused-vars
module.exports = function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details;

  // Invalid ObjectId, e.g. /api/students/abc
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for ${err.path}: ${JSON.stringify(err.value)}`;
  }

  // Duplicate unique key
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || err.keyPattern || {})[0] || 'field';
    const value = err.keyValue ? err.keyValue[field] : '';
    message = `${FIELD_LABELS[field] || field} "${value}" is already in use`;
    details = [{ field, message }];
  }

  // Mongoose schema validation
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  }

  // Body parser errors
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Malformed JSON in request body';
  }
  if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large';
  }

  // CORS rejection
  if (message.startsWith('CORS:')) {
    statusCode = 403;
  }

  if (statusCode >= 500) {
    console.error('💥 Server error:', err);
  }

  const body = {
    success: false,
    message: statusCode >= 500 && nodeEnv === 'production' ? 'Something went wrong' : message,
  };
  if (details && details.length) body.errors = details;
  if (nodeEnv === 'development' && statusCode >= 500) body.stack = err.stack;

  res.status(statusCode).json(body);
};
