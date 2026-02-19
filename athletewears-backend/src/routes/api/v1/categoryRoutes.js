const express = require('express');
const router = express.Router();
const {
  getAllCategories,
  getCategoryBySlug,
  getCategoryTree
} = require('../../../controllers/product/categoryController');

// Public routes
router.get('/', getAllCategories);
router.get('/tree', getCategoryTree);
router.get('/:slug', getCategoryBySlug);

module.exports = router;