const express = require('express');
const router = express.Router();
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  applyCoupon,
  removeCoupon,
  getCartSummary
} = require('../../../controllers/cart/cartController');

const { protect } = require('../../../middleware/authMiddleware');

// All cart routes require authentication
router.use(protect);

// Cart routes
router.route('/')
  .get(getCart)
  .delete(clearCart);

router.route('/summary')
  .get(getCartSummary);

router.route('/items')
  .post(addToCart);

router.route('/items/:itemId')
  .put(updateCartItem)
  .delete(removeCartItem);

router.route('/coupon')
  .post(applyCoupon)
  .delete(removeCoupon);

module.exports = router;