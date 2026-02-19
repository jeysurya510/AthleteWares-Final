const Payment = require('../../models/Payment');
const PaymentTransaction = require('../../models/PaymentTransaction');
const Order = require('../../models/Order');

exports.markPaymentSuccess = async ({ orderId, providerData }) => {
  const payment = await Payment.findOneAndUpdate(
    { providerOrderId: providerData.order_id },
    {
      status: 'paid',
      providerPaymentId: providerData.payment_id,
      providerSignature: providerData.signature,
      paidAt: new Date()
    },
    { new: true }
  );

  await Order.findByIdAndUpdate(orderId, {
    paymentStatus: 'paid',
    status: 'confirmed'
  });

  await PaymentTransaction.create({
    payment: payment._id,
    event: 'paid',
    payload: providerData
  });

  return payment;
};
