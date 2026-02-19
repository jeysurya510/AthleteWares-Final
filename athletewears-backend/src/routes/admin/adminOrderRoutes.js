const express = require('express');
const router = express.Router();
const {
  getAllOrders,
  getOrderByIdAdmin,
  updateOrderStatus,
  updatePaymentStatus,
  getOrderStats
} = require('../../controllers/admin/adminOrderController');

const { protect, authorize } = require('../../middleware/adminMiddleware');

// Apply auth middleware to all routes
router.use(protect);
router.use(authorize('admin', 'editor', 'staff'));

// Order routes
router.route('/')
  .get(getAllOrders);

router.route('/stats')
  .get(getOrderStats);

router.route('/:id')
  .get(getOrderByIdAdmin);

router.route('/:id/status')
  .put(updateOrderStatus);

router.route('/:id/payment-status')
  .put(updatePaymentStatus);

module.exports = router;