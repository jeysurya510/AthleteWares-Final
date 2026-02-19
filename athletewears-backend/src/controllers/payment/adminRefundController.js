const Order = require('../../models/Order');

// Admin: Get all refunded orders
exports.getRefundRequests = async (req, res, next) => {
  try {
    const orders = await Order.find({
      paymentStatus: 'refunded'
    }).sort({ refundedAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Refund a specific order manually
exports.processRefundByAdmin = async (req, res, next) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    order.paymentStatus = 'refunded';
    order.status = 'returned';
    order.refundAmount = order.total;
    order.refundedAt = new Date();

    await order.save();

    res.status(200).json({
      success: true,
      message: 'Refund completed by admin',
      refundAmount: order.refundAmount
    });
  } catch (error) {
    next(error);
  }
};
