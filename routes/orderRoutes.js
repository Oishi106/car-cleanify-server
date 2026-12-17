const express = require('express');
const router = express.Router();
const {
  getSlotAvailability,
  createOrder,
  getMyOrders,
  getOrder,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
} = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/availability', getSlotAvailability);
router.get('/my', protect, getMyOrders);

router.route('/')
  .get(protect, adminOnly, getAllOrders)
  .post(protect, createOrder);

router.get('/:id', protect, getOrder);
router.put('/:id/status', protect, adminOnly, updateOrderStatus);
router.put('/:id/cancel', protect, cancelOrder);

module.exports = router;
