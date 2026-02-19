const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../../middleware/adminMiddleware');
const { downloadInvoiceAdmin } = require('../../controllers/admin/adminInvoiceController');
const { lowStockProducts } = require('../../controllers/admin/adminInventoryController');

// Admin & Staff only
router.use(protect);
router.use(authorize('admin', 'staff'));

router.get('/low-stock', lowStockProducts);
router.get('/:orderId/download', downloadInvoiceAdmin);

module.exports = router;
