const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../../middleware/adminMiddleware');
const {
  createWarehouse,
  getWarehouses,
  updateWarehouse
} = require('../../controllers/admin/adminWarehouseController');

router.use(protect);
router.use(authorize('admin'));

router.post('/', createWarehouse);
router.get('/', getWarehouses);
router.put('/:id', updateWarehouse);

module.exports = router;
