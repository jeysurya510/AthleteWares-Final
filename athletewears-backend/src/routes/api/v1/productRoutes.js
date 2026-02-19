const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProductBySlug,
  getFeaturedProducts,
  getNewArrivals,
  getRelatedProducts,
  getProductsByCategory,
  searchProducts
} = require('../../../controllers/product/productController');

/**
 * @swagger
 * /products:
 *   get:
 *     summary: Get all products
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Product list
 */


// Public routes
router.get('/', getAllProducts);
router.get('/featured', getFeaturedProducts);
router.get('/new-arrivals', getNewArrivals);
router.get('/search/:keyword', searchProducts);
router.get('/:slug', getProductBySlug);
router.get('/:id/related', getRelatedProducts);

// Category products route (separate but related)
router.get('/category/:slug/products', getProductsByCategory);

module.exports = router;