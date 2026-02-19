const Return = require('../../models/Return');
const Order = require('../../models/Order');

// USER – request return / exchange
exports.requestReturn = async (req, res, next) => {
  try {
    const { orderId, reason, type } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const existing = await Return.findOne({ order: orderId });
    if (existing) {
      return res.status(400).json({ message: 'Return already requested' });
    }

    const newReturn = await Return.create({
      order: orderId,
      user: req.user._id,
      reason,
      type
    });

    res.status(201).json({ success: true, data: newReturn });
  } catch (err) {
    next(err);
  }
};

// USER – view own returns
exports.getMyReturns = async (req, res, next) => {
  try {
    const returns = await Return.find({ user: req.user._id })
      .populate('order', 'orderNumber total')
      .sort('-createdAt');

    res.json({ success: true, data: returns });
  } catch (err) {
    next(err);
  }
};
