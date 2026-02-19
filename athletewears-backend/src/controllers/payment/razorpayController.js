const Payment = require('../../models/Payment');
const Order = require('../../models/Order');
const { createRazorpayOrder, verifySignature } = require('../../services/payment/razorpayService');
const { markPaymentSuccess } = require('../../services/payment/paymentService');
const { sendPaymentSuccessEmail } = require('../../services/email/emailService');



exports.createPaymentOrder = async (req, res, next) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const rpOrder = await createRazorpayOrder({
      amount: order.total,
      receipt: order.orderNumber
    });

    await Payment.create({
      order: order._id,
      user: order.user,
      provider: 'razorpay',
      amount: order.total,
      providerOrderId: rpOrder.id
    });

    res.json({
      success: true,
      razorpayOrderId: rpOrder.id,
      amount: order.total,
      currency: 'INR',
      key: process.env.RAZORPAY_KEY_ID
    });
  } catch (err) {
    next(err);
  }
};

exports.verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

    const isValid = verifySignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature
    });

    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    await markPaymentSuccess({
      orderId,
      providerData: {
        order_id: razorpay_order_id,
        payment_id: razorpay_payment_id,
        signature: razorpay_signature
      }
    });

     sendPaymentSuccessEmail(order, order.user).catch(console.error);

    res.json({ success: true, message: 'Payment verified successfully' });
   
  } catch (err) {
    next(err);
  }
};
