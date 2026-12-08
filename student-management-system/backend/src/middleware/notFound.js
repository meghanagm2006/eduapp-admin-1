const ApiError = require('../utils/ApiError');

/** 404 handler for unknown routes. */
module.exports = function notFound(req, res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};
