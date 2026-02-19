const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../../middleware/adminMiddleware');
const {
  getDashboardAnalytics,
  getOrdersOverTime,
  getRevenueOverTime
} = require('../../controllers/admin/adminAnalyticsController');

// 🔐 Admin / Staff
router.use(protect);
router.use(authorize('admin', 'staff'));

router.get('/dashboard', getDashboardAnalytics);
router.get('/orders-over-time', getOrdersOverTime);
router.get('/revenue-over-time', getRevenueOverTime);

module.exports = router;
