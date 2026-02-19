// src/services/order/checkoutService.js

const Cart = require('../../models/Cart');
const Order = require('../../models/Order');
const Product = require('../../models/Product');
const { calculateOrderTotals } = require('../../utils/orderCalculator');

exports.processCheckout = async ({ user, shippingAddress, billingAddress, paymentMethod }) => {
  const cart = await Cart.findOne({ user: user._id }).populate('items.product');

  if (!cart || cart.items.length === 0) {
    throw new Error('Cart is empty');
  }

  const orderItems = cart.items.map(item => ({
    product: item.product._id,
    productName: item.product.name,
    productImage: item.product.images?.[0]?.url,
    quantity: item.quantity,
    unitPrice: item.price,
    totalPrice: item.price * item.quantity,
    variant: item.variant
  }));

  const totals = calculateOrderTotals({
    items: orderItems,
    coupon: cart.coupon,
    shippingCharge: cart.shippingMethod?.cost || 0,
    taxRate: 0.05 // 5% GST (adjust later)
  });

  const order = await Order.create({
    user: user._id,
    items: orderItems,
    subtotal: totals.subtotal,
    discount: totals.discount,
    shippingCharge: totals.shippingCharge,
    tax: totals.tax,
    total: totals.total,
    paymentMethod,
    paymentStatus: 'pending',
    shippingAddress,
    billingAddress,
    status: 'pending'
  });

  // Clear cart AFTER order creation
  cart.items = [];
  cart.coupon = null;
  await cart.save();

  return order;
};
