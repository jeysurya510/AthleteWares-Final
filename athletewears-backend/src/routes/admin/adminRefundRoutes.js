const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../../middleware/adminMiddleware');
const {
  getRefundRequests,
  processRefundByAdmin
} = require('../../controllers/payment/adminRefundController');

// Admin & Staff only
router.use(protect);
router.use(authorize('admin', 'staff'));

router.get('/', getRefundRequests);
router.put('/:orderId', processRefundByAdmin);

module.exports = router;
