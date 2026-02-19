const express = require('express');
const router = express.Router();

const { protect } = require('../../middleware/authMiddleware');
const { adminOnly } = require('../../middleware/adminMiddleware');

const {
  getInventory,
  updateInventory,
  lowStockProducts
} = require('../../controllers/admin/adminInventoryController');

router.use(protect, adminOnly);

router.get('/', getInventory);
router.get('/low-stock', lowStockProducts);
router.put('/:id', updateInventory);

module.exports = router;
