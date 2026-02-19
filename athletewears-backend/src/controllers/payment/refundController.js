const Order = require('../../models/Order');

exports.requestRefund = async (req, res, next) => {
  try {
    const { orderId, reason } = req.body;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (order.paymentStatus !== 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Refund allowed only for paid orders'
      });
    }

    order.paymentStatus = 'refunded';
    order.status = 'returned';
    order.refundAmount = order.total;
    order.refundedAt = new Date();
    order.returnReason = reason || 'Customer requested refund';

    await order.save();

    res.status(200).json({
      success: true,
      message: 'Refund processed successfully',
      refundAmount: order.refundAmount
    });

  } catch (error) {
    next(error);
  }
};
