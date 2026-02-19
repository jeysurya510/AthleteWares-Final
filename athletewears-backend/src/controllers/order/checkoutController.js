// src/controllers/order/checkoutController.js

const { processCheckout } = require('../../services/order/checkoutService');

exports.checkout = async (req, res, next) => {
  try {
    const { shippingAddress, billingAddress, paymentMethod } = req.body;

    if (!shippingAddress || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Shipping address and payment method are required'
      });
    }

    const order = await processCheckout({
      user: req.user,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      paymentMethod
    });

    res.status(201).json({
      success: true,
      message: 'Checkout successful. Proceed to payment.',
      orderId: order._id,
      orderNumber: order.orderNumber,
      amount: order.total
    });

  } catch (error) {
    next(error);
  }
};
