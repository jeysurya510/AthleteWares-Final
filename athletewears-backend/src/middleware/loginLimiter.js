const rateLimit = require('express-rate-limit');

exports.loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 mins
  max: 5,                  // only 5 attempts
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: 'Too many login attempts. Try again after 10 minutes'
  }
});
