const express = require('express');
const router = express.Router();
const {
  createOrder,
  getUserOrders,
  getOrderById,
  cancelOrder,
  trackOrder,
  getInvoice,
  requestReturn
} = require('../../../controllers/order/orderController');

const { protect } = require('../../../middleware/authMiddleware');
const { checkout } = require('../../../controllers/order/checkoutController');

// All order routes require authentication
router.use(protect);

// Order routes
router.route('/')
  .get(getUserOrders)
  .post(createOrder);

router.route('/:id')
  .get(getOrderById);

router.route('/:id/cancel')
  .put(cancelOrder);

router.route('/:id/track')
  .get(trackOrder);

router.route('/:id/invoice')
  .get(getInvoice);

router.route('/:id/return')
  .post(requestReturn);
router.post('/checkout', checkout);

module.exports = router;