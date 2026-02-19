const Order = require('../../models/Order');

exports.createPayment = async (req, res) => {
  try {
    const { orderId, paymentMethod } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Dummy success (gateway integration later)
    order.paymentMethod = paymentMethod;
    order.paymentStatus = 'paid';
    await order.save();

    res.status(200).json({
      success: true,
      message: 'Payment successful',
      order
    });
  } catch (error) {
    res.status(500).json({ message: 'Payment failed' });
  }
};

exports.verifyPayment = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Payment verified'
  });
};
