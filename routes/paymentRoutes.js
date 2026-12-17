const express = require('express');
const router = express.Router();
const {
  getPaymentConfig,
  createCheckoutSession,
  verifyCheckoutSession,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

router.get('/config', getPaymentConfig);
router.post('/create-checkout-session', protect, createCheckoutSession);
router.post('/verify-session', protect, verifyCheckoutSession);

module.exports = router;
