const express = require('express');
const router = express.Router();

const { protect } = require('../../../middleware/authMiddleware');
const { applyCoupon, removeCoupon } = require('../../../controllers/coupon/couponController');

router.use(protect);

router.post('/apply', applyCoupon);
router.delete('/remove', removeCoupon);

module.exports = router;
