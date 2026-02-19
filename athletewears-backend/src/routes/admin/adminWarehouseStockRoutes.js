const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../../middleware/adminMiddleware');
const {
  getWarehouseStock,
  updateStock,
  getLowStock
} = require('../../controllers/admin/adminWarehouseStockController');

router.use(protect);
router.use(authorize('admin', 'staff'));

router.get('/', getWarehouseStock);
router.get('/low-stock', getLowStock);
router.put('/:id', updateStock);

module.exports = router;
