const rateLimit = require('express-rate-limit');

exports.paymentLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: 'Too many payment requests'
  }
});
