const express = require('express');
const router = express.Router();

const {
  addAddress,
  updateAddress,
  deleteAddress,
  getAddresses
} = require('../../../controllers/user/addressController');

const { protect } = require('../../../middleware/authMiddleware');

router.use(protect);

router.get('/', getAddresses);
router.post('/', addAddress);
router.put('/:id', updateAddress);
router.delete('/:id', deleteAddress);

module.exports = router;
