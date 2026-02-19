const Order = require('../../models/Order');
const Payment = require('../../models/Payment');
const OrderStatusHistory = require('../../models/OrderStatusHistory');

exports.handlePaymentSuccess = async (payment) => {
  const dbPayment = await Payment.findOne({
    providerOrderId: payment.order_id
  });

  if (!dbPayment) return;

  const order = await Order.findById(dbPayment.order);

  if (!order) return;

  order.paymentStatus = 'paid';
  order.status = 'confirmed';
  order.paymentId = payment.id;
  order.paidAt = new Date();

  await order.save();

  await OrderStatusHistory.create({
    order: order._id,
    status: 'confirmed',
    paymentStatus: 'paid',
    changedByType: 'system',
    notes: 'Payment captured via webhook'
  });

  console.log(`✅ Payment confirmed for order ${order.orderNumber}`);
};

exports.handlePaymentFailure = async (payment) => {
  const dbPayment = await Payment.findOne({
    providerOrderId: payment.order_id
  });

  if (!dbPayment) return;

  const order = await Order.findById(dbPayment.order);

  if (!order) return;

  order.paymentStatus = 'failed';
  order.status = 'pending';

  await order.save();

  await OrderStatusHistory.create({
    order: order._id,
    status: 'pending',
    paymentStatus: 'failed',
    changedByType: 'system',
    notes: 'Payment failed via webhook'
  });

  console.log(`❌ Payment failed for order ${order.orderNumber}`);
};
