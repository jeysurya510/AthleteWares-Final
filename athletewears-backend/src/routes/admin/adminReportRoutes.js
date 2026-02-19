const express = require('express');
const router = express.Router();

const { protect } = require('../../middleware/authMiddleware');
const { adminOnly } = require('../../middleware/adminMiddleware');

const {
  getSalesReport,
  getOrdersReport,
  getTopProducts,
  exportOrdersExcel
} = require('../../controllers/admin/adminReportController');

router.use(protect, adminOnly);

router.get('/sales', getSalesReport);
router.get('/orders', getOrdersReport);
router.get('/top-products', getTopProducts);
router.get('/export', exportOrdersExcel);

module.exports = router;
