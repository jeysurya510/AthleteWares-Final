const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../../middleware/adminMiddleware');
const {
  getAllReturns,
  updateReturnStatus
} = require('../../controllers/admin/adminReturnController');

router.use(protect);
router.use(authorize('admin', 'staff'));

router.get('/', getAllReturns);
router.put('/:id', updateReturnStatus);

module.exports = router;
