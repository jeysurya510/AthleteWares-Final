const express = require('express');
const router = express.Router();
const { razorpayWebhook } = require('../webhooks/razorpayWebhook');

// Razorpay webhook endpoint
router.post(
  '/razorpay',
  express.raw({ type: 'application/json' }),
  razorpayWebhook
);

module.exports = router;
