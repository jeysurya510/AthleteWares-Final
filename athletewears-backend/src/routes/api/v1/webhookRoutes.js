const express = require('express');
const router = express.Router();
const webhookController = require('../../../controllers/payment/webhookController');

// Razorpay webhook endpoint
router.post(
  '/razorpay',
  express.raw({ type: 'application/json' }),
  webhookController.handleRazorpayWebhook
);

module.exports = router;
