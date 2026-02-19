const express = require('express');
const router = express.Router();

const { protect } = require('../../../middleware/authMiddleware');
const {
  requestReturn,
  getMyReturns
} = require('../../../controllers/returns/returnController');

router.use(protect);

router.post('/', requestReturn);
router.get('/my', getMyReturns);

module.exports = router;
