// src/middleware/rateLimitMiddleware.js

if (process.env.NODE_ENV === 'development') {
  module.exports = (req, res, next) => next();
  return;
}

const rateLimit = require('express-rate-limit');

module.exports = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
