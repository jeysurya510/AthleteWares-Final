// src/utils/orderCalculator.js

exports.calculateOrderTotals = ({ items, coupon, shippingCharge = 0, taxRate = 0 }) => {
  let subtotal = 0;

  items.forEach(item => {
    subtotal += item.unitPrice * item.quantity;
  });

  let discount = 0;

  if (coupon) {
    if (coupon.discountType === 'percentage') {
      discount = (subtotal * coupon.discount) / 100;
    } else if (coupon.discountType === 'fixed') {
      discount = coupon.discount;
    }
  }

  const tax = (subtotal - discount) * taxRate;
  const total = Math.max(0, subtotal - discount + shippingCharge + tax);

  return {
    subtotal,
    discount,
    tax,
    shippingCharge,
    total
  };
};
