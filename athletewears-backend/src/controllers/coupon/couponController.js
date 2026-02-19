const Coupon = require('../../models/Coupon');
const Cart = require('../../models/Cart');

exports.applyCoupon = async (req, res, next) => {
  try {
    const { code } = req.body;

    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });

    if (!coupon)
      return res.status(400).json({ success: false, message: 'Invalid coupon' });

    if (coupon.expiryDate < new Date())
      return res.status(400).json({ success: false, message: 'Coupon expired' });

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit)
      return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });

    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart || cart.subtotal < coupon.minOrderValue)
      return res.status(400).json({ success: false, message: 'Minimum order value not met' });

    // Calculate discount
    let discount =
      coupon.discountType === 'percentage'
        ? (cart.subtotal * coupon.discountValue) / 100
        : coupon.discountValue;

    if (coupon.maxDiscount)
      discount = Math.min(discount, coupon.maxDiscount);

    cart.coupon = {
      code: coupon.code,
      discount
    };

    await cart.save();

    res.json({
      success: true,
      discount,
      cart
    });
  } catch (err) {
    next(err);
  }
};

exports.removeCoupon = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });

    cart.coupon = null;
    await cart.save();

    res.json({ success: true, message: 'Coupon removed' });
  } catch (err) {
    next(err);
  }
};
