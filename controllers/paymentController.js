const asyncHandler = require('express-async-handler');
const Stripe = require('stripe');
const Order = require('../models/Order');
const { emitOrderEvent } = require('../utils/orderSocket');

const getStripeClient = () => {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key || key.includes('your_') || !key.startsWith('sk_')) {
    return null;
  }
  return new Stripe(key);
};

const markOrderAsPaid = async (order, session, app = null) => {
  if (!order) return null;

  const transactionId =
    typeof session.payment_intent === 'string'
      ? session.payment_intent
      : session.payment_intent?.id || session.id;

  if (!order.isPaid) {
    order.isPaid = true;
    order.paidAt = new Date();
    order.paymentMethod = 'card';
    order.paymentResult = {
      id: session.id,
      status: session.payment_status || 'paid',
      transactionId,
      paidAt: new Date(),
    };
    if (order.status === 'pending') {
      order.status = 'confirmed';
    }
    await order.save();
    emitOrderEvent(app, 'order:status_updated', order);
  }

  return order;
};

// @desc    Return Stripe configuration availability (without leaking secret)
// @route   GET /api/payments/config
// @access  Public
const getPaymentConfig = asyncHandler(async (_req, res) => {
  const configured = Boolean(getStripeClient());
  res.json({
    success: true,
    stripeConfigured: configured,
    currency: (process.env.STRIPE_CURRENCY || 'bdt').toUpperCase(),
  });
});

// @desc    Create Stripe Hosted Checkout session for an order
// @route   POST /api/payments/create-checkout-session
// @access  Private
const createCheckoutSession = asyncHandler(async (req, res) => {
  const stripe = getStripeClient();
  if (!stripe) {
    res.status(400);
    throw new Error(
      'Stripe test secret key is not configured. Add STRIPE_SECRET_KEY=sk_test_... to car-cleanify-server/.env and restart the server.'
    );
  }

  const { orderId } = req.body;
  if (!orderId) {
    res.status(400);
    throw new Error('orderId is required');
  }

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (
    order.user.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    res.status(403);
    throw new Error('Not authorized to pay for this order');
  }

  if (order.status === 'cancelled') {
    res.status(400);
    throw new Error('Cannot pay for a cancelled order');
  }

  if (order.isPaid) {
    res.status(400);
    throw new Error('This order is already paid');
  }

  const currency = (process.env.STRIPE_CURRENCY || 'bdt').toLowerCase();
  const clientOrigin = (process.env.CLIENT_URL || 'http://localhost:3000').replace(/\/$/, '');

  const lineItems = (order.items || []).map((item) => ({
    price_data: {
      currency,
      product_data: {
        name: item.name || 'CarCleanify Service / Product',
      },
      unit_amount: Math.max(50, Math.round(Number(item.price || 0) * 100)),
    },
    quantity: Math.max(1, Number(item.quantity || 1)),
  }));

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: req.user.email,
    line_items: lineItems,
    metadata: {
      orderId: String(order._id),
      userId: String(req.user._id),
    },
    success_url: `${clientOrigin}/payment/success?session_id={CHECKOUT_SESSION_ID}&orderId=${order._id}`,
    cancel_url: `${clientOrigin}/payment/cancel?orderId=${order._id}`,
  });

  res.status(201).json({
    success: true,
    sessionId: session.id,
    url: session.url,
  });
});

// @desc    Verify Stripe Checkout session after redirect and mark order paid
// @route   POST /api/payments/verify-session
// @access  Private
const verifyCheckoutSession = asyncHandler(async (req, res) => {
  const stripe = getStripeClient();
  if (!stripe) {
    res.status(400);
    throw new Error('Stripe is not configured on the server');
  }

  const { sessionId, orderId } = req.body;
  if (!sessionId) {
    res.status(400);
    throw new Error('sessionId is required');
  }

  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (!session || session.payment_status !== 'paid') {
    res.status(400);
    throw new Error('Payment has not been completed yet');
  }

  const targetOrderId = orderId || session.metadata?.orderId;
  if (!targetOrderId) {
    res.status(400);
    throw new Error('Order reference missing on payment session');
  }

  const order = await Order.findById(targetOrderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (
    order.user.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    res.status(403);
    throw new Error('Not authorized to verify this order');
  }

  await markOrderAsPaid(order, session, req.app);

  res.json({
    success: true,
    message: 'Payment verified successfully',
    order,
  });
});

// @desc    Stripe Webhook handler (mounted with express.raw)
// @route   POST /api/payments/webhook
// @access  Public (Stripe signature verified)
const handleStripeWebhook = async (req, res) => {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();

  if (!stripe || !webhookSecret) {
    return res.status(400).send('Stripe webhook not configured');
  }

  const signature = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
  } catch (err) {
    console.error('Stripe webhook signature failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const orderId = session?.metadata?.orderId;
    if (orderId && session.payment_status === 'paid') {
      const order = await Order.findById(orderId);
      await markOrderAsPaid(order, session, req.app);
    }
  }

  return res.json({ received: true });
};

module.exports = {
  getPaymentConfig,
  createCheckoutSession,
  verifyCheckoutSession,
  handleStripeWebhook,
};
