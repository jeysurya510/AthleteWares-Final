const express = require('express');
const router = express.Router();
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  moveToCart,
  checkInWishlist
} = require('../../../controllers/cart/wishlistController');

const { protect } = require('../../../middleware/authMiddleware');

// All wishlist routes require authentication
router.use(protect);

// Wishlist routes
router.route('/')
  .get(getWishlist);

router.route('/items')
  .post(addToWishlist);

router.route('/items/:itemId')
  .delete(removeFromWishlist);

router.route('/items/:itemId/move-to-cart')
  .post(moveToCart);

router.route('/check/:productId')
  .get(checkInWishlist);

module.exports = router;