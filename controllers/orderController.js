const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Product = require('../models/Product');
const ShopProduct = require('../models/ShopProduct');
const { emitOrderEvent, emitSlotsUpdated } = require('../utils/orderSocket');

const SERVICE_SLOTS = ['9:00 AM', '11:00 AM', '1:00 PM', '3:00 PM', '5:00 PM'];
const MAX_BAYS_PER_SLOT = Number(process.env.MAX_BAYS_PER_SLOT || 3);

const getDayWindow = (dateInput) => {
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return null;

  const dateKey = parsed.toISOString().split('T')[0];
  const start = new Date(`${dateKey}T00:00:00.000Z`);
  const end = new Date(`${dateKey}T23:59:59.999Z`);
  return { dateKey, start, end };
};

const activeBayFilter = (window, extra = {}) => ({
  scheduledDate: { $gte: window.start, $lte: window.end },
  status: { $ne: 'cancelled' },
  orderType: { $ne: 'shop' },
  note: { $not: /^Shop (Product )?Order/i },
  ...extra,
});

// @desc    Get live bay slot availability for a given date
// @route   GET /api/orders/availability?date=YYYY-MM-DD
// @access  Public
const getSlotAvailability = asyncHandler(async (req, res) => {
  const requestedDate = req.query.date || new Date().toISOString().split('T')[0];
  const window = getDayWindow(requestedDate);

  if (!window) {
    res.status(400);
    throw new Error('Invalid date format. Use YYYY-MM-DD.');
  }

  const grouped = await Order.aggregate([
    { $match: activeBayFilter(window) },
    { $group: { _id: '$scheduledTime', count: { $sum: 1 } } },
  ]);

  const countMap = new Map(grouped.map((g) => [g._id, g.count]));
  const slots = SERVICE_SLOTS.map((time) => {
    const booked = countMap.get(time) || 0;
    const remaining = Math.max(0, MAX_BAYS_PER_SLOT - booked);
    return {
      time,
      booked,
      remaining,
      isFull: remaining === 0,
    };
  });

  res.json({
    success: true,
    date: window.dateKey,
    maxCapacity: MAX_BAYS_PER_SLOT,
    slots,
  });
});

// @desc    Create order
// @route   POST /api/orders
// @access  Private
const createOrder = asyncHandler(async (req, res) => {
  const { items, scheduledDate, scheduledTime, address, paymentMethod, note } = req.body;

  if (!items || items.length === 0) {
    res.status(400);
    throw new Error('No order items');
  }

  let itemsPrice = 0;
  let hasServiceItem = false;
  const orderItems = [];
  const shopDecrements = [];

  for (const item of items) {
    let product = await Product.findById(item.product);
    let isShopItem = false;

    if (!product || !product.isActive) {
      product = await ShopProduct.findById(item.product);
      isShopItem = true;
    }

    if (!product || !product.isActive) {
      res.status(404);
      throw new Error(`Item not found: ${item.product}`);
    }

    if (!isShopItem) {
      hasServiceItem = true;
    }

    if (isShopItem && typeof product.stock === 'number' && product.stock < item.quantity) {
      res.status(400);
      throw new Error(`Insufficient stock for ${product.name}`);
    }

    const price = product.discountPrice > 0 ? product.discountPrice : product.price;
    itemsPrice += price * item.quantity;

    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.image || '',
      price,
      quantity: item.quantity,
    });

    if (isShopItem && typeof product.stock === 'number') {
      shopDecrements.push({ id: product._id, qty: item.quantity });
    }
  }

  const slotTime = scheduledTime || '11:00 AM';
  let resolvedDate = scheduledDate || new Date();

  if (hasServiceItem) {
    const window = getDayWindow(resolvedDate);
    if (!window) {
      res.status(400);
      throw new Error('Valid scheduled service date is required');
    }

    const existingCount = await Order.countDocuments(
      activeBayFilter(window, { scheduledTime: slotTime })
    );

    if (existingCount >= MAX_BAYS_PER_SLOT) {
      res.status(409);
      throw new Error(
        `All ${MAX_BAYS_PER_SLOT} studio bays for ${slotTime} on ${window.dateKey} are booked. Please pick another time slot.`
      );
    }

    resolvedDate = new Date(`${window.dateKey}T12:00:00.000Z`);
  }

  for (const dec of shopDecrements) {
    await ShopProduct.findByIdAndUpdate(dec.id, {
      $inc: { stock: -dec.qty },
    });
  }

  const order = await Order.create({
    user: req.user._id,
    orderType: hasServiceItem ? 'service' : 'shop',
    items: orderItems,
    address,
    scheduledDate: resolvedDate,
    scheduledTime: slotTime,
    paymentMethod,
    itemsPrice,
    shippingPrice: 0,
    taxPrice: 0,
    totalPrice: itemsPrice,
    note,
  });

  emitOrderEvent(req.app, 'order:created', order);
  if (hasServiceItem) {
    emitSlotsUpdated(req.app, order.scheduledDate);
  }
  res.status(201).json({ success: true, order });
});

// @desc    Get my orders
// @route   GET /api/orders/my
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    Order.find({ user: req.user._id })
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit)),
    Order.countDocuments({ user: req.user._id }),
  ]);

  res.json({ success: true, total, orders });
});

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (
    order.user._id.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    res.status(403);
    throw new Error('Not authorized to view this order');
  }

  res.json({ success: true, order });
});

// @desc    Get all orders
// @route   GET /api/orders
// @access  Admin
const getAllOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = status ? { status } : {};
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate('user', 'name email phone')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit)),
    Order.countDocuments(query),
  ]);

  res.json({ success: true, total, orders });
});

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, trackingNumber } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const prevStatus = order.status;
  order.status = status;
  if (trackingNumber) order.trackingNumber = trackingNumber;

  if (status === 'completed') {
    order.isCompleted = true;
    order.completedAt = Date.now();
  }

  await order.save();
  emitOrderEvent(req.app, 'order:status_updated', order);
  if (order.orderType !== 'shop' && (status === 'cancelled' || prevStatus === 'cancelled')) {
    emitSlotsUpdated(req.app, order.scheduledDate);
  }
  res.json({ success: true, order });
});

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized');
  }

  if (['completed', 'cancelled'].includes(order.status)) {
    res.status(400);
    throw new Error(`Order already ${order.status}`);
  }

  order.status = 'cancelled';
  await order.save();

  emitOrderEvent(req.app, 'order:status_updated', order);
  if (order.orderType !== 'shop') {
    emitSlotsUpdated(req.app, order.scheduledDate);
  }
  res.json({ success: true, message: 'Order cancelled', order });
});

module.exports = {
  getSlotAvailability,
  createOrder,
  getMyOrders,
  getOrder,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
};
