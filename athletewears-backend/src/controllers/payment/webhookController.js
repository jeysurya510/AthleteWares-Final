const crypto = require('crypto');
const Order = require('../../models/Order');
const Payment = require('../../models/Payment');
const PaymentTransaction = require('../../models/PaymentTransaction');
const { sendPaymentSuccessEmail } = require('../../services/email/emailService');

exports.handleRazorpayWebhook = async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

    const shasum = crypto.createHmac('sha256', secret);
    shasum.update(req.body);
    const digest = shasum.digest('hex');

    const signature = req.headers['x-razorpay-signature'];

    if (digest !== signature) {
      return res.status(400).json({ message: 'Invalid webhook signature' });
    }

    const event = JSON.parse(req.body.toString());

    // PAYMENT SUCCESS
    if (event.event === 'payment.captured') {
      const paymentEntity = event.payload.payment.entity;

      const payment = await Payment.findOne({
        razorpayPaymentId: paymentEntity.id,
      }).populate('order user');

      if (!payment) return res.status(200).json({ ok: true });

      // Update payment
      payment.status = 'paid';
      await payment.save();

      // Update order
      const order = payment.order;
      order.paymentStatus = 'paid';
      order.orderStatus = 'confirmed';
      await order.save();

      // Transaction log
      await PaymentTransaction.create({
        payment: payment._id,
        type: 'credit',
        amount: payment.amount,
        gatewayResponse: paymentEntity,
      });

      // Send email
      await sendPaymentSuccessEmail(order, payment.user);
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook Error:', error);
    res.status(500).json({ message: 'Webhook failed' });
  }
};
