const Refund = require('../../models/Refund');
const Order = require('../../models/Order');
const { reduceStock } = require('../../services/inventoryService');
const { restoreStock } = require('../../services/inventoryService');

const requestRefund = async (req, res) => {
  try {
    const { orderId, reason } = req.body;

    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.paymentStatus !== 'paid') {
      return res.status(400).json({ message: 'Order not paid' });
    }

    const refund = await Refund.create({
      order: order._id,
      user: req.user._id,
      amount: order.total,
      reason
    });

    order.status = 'cancel_requested';
    await order.save();

    res.status(201).json({
      success: true,
      refund
    });

    await reduceStock(order.items, req.user._id);
    await restoreStock(order.items, 'refund');

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Refund request failed' });
  }
};

module.exports = requestRefund;
