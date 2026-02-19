const Razorpay = require('razorpay');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

exports.createRefund = async (order) => {
  return await razorpay.payments.refund(order.razorpayPaymentId, {
    amount: order.totalAmount * 100,
  });
};
