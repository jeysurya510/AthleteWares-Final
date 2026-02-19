const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../../middleware/adminMiddleware');
const {
  getSeoSettings,
  updateGlobalSeo,
  updatePageSeo
} = require('../../controllers/admin/adminSeoController');

router.use(protect);
router.use(authorize('admin'));

router.get('/', getSeoSettings);
router.put('/global', updateGlobalSeo);
router.put('/page/:pagePath', updatePageSeo);

module.exports = router;
