const express = require('express');
const router = express.Router();
const {
  addReview,
  getProductReviews,
  deleteReview
} = require('../../../controllers/reviewController');

const { protect, authorize } = require('../../../middleware/authMiddleware');

// User
router.post('/', protect, addReview);

// Public
router.get('/:productId', getProductReviews);

// Admin
router.delete('/:id', protect, authorize('admin'), deleteReview);

module.exports = router;
