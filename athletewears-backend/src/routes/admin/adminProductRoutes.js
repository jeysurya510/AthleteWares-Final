const express = require('express');
const router = express.Router();
const {
  createProduct,
  updateProduct,
  deleteProduct,
  getAllProductsAdmin,
  getProductByIdAdmin,
  updateProductStock,
  bulkUpdateProducts,
  getProductStats
} = require('../../controllers/admin/adminProductController');
const { protect, authorize } = require('../../middleware/adminMiddleware');

// Apply auth middleware to all routes
router.use(protect);
router.use(authorize('admin', 'editor', 'staff'));

// Product CRUD routes
router.route('/')
  .get(getAllProductsAdmin)
  .post(createProduct);

router.route('/:id')
  .get(getProductByIdAdmin)
  .put(updateProduct)
  .delete(deleteProduct);

// Special routes
router.put('/:id/stock', updateProductStock);
router.put('/bulk-update', bulkUpdateProducts);
router.get('/stats', getProductStats);

module.exports = router;