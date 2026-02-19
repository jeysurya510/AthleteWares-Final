const express = require('express');
const router = express.Router();

const { protect } = require('../../middleware/authMiddleware');
const { adminOnly } = require('../../middleware/adminMiddleware');

const {
  createCoupon,
  getAllCoupons,
  updateCoupon,
  deleteCoupon
} = require('../../controllers/admin/adminCouponController');

router.use(protect, adminOnly);

router.post('/', createCoupon);
router.get('/', getAllCoupons);
router.put('/:id', updateCoupon);
router.delete('/:id', deleteCoupon);

module.exports = router;
