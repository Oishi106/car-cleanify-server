const asyncHandler = require('express-async-handler');
const { Cart } = require('../models/Category');
const Product = require('../models/Product');
const ShopProduct = require('../models/ShopProduct');

const resolveCatalogItem = async (productId) => {
  let doc = await ShopProduct.findById(productId).populate('category', 'name');
  if (doc && doc.isActive) {
    return { doc, itemType: 'shop' };
  }

  doc = await Product.findById(productId).populate('category', 'name');
  if (doc && doc.isActive) {
    return { doc, itemType: 'service' };
  }

  return null;
};

const enrichCartItems = async (cart) => {
  if (!cart || !Array.isArray(cart.items)) return [];

  const enriched = [];
  for (const item of cart.items) {
    if (item.name && item.price >= 0) {
      enriched.push(item);
      continue;
    }

    const found = await resolveCatalogItem(item.product);
    if (found) {
      const { doc, itemType } = found;
      const price = doc.discountPrice > 0 ? doc.discountPrice : doc.price;
      enriched.push({
        product: doc._id,
        itemType,
        name: doc.name,
        image: doc.image || '',
        category: doc.category?.name || 'Shop',
        quantity: item.quantity || 1,
        price,
      });
    }
  }
  return enriched;
};

// @desc    Get cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return res.json({ success: true, cart: { items: [], total: 0 } });
  }

  const items = await enrichCartItems(cart);
  const total = items.reduce((sum, i) => sum + Number(i.price || 0) * Number(i.quantity || 1), 0);

  res.json({
    success: true,
    cart: {
      _id: cart._id,
      user: cart.user,
      items,
      total,
    },
  });
});

// @desc    Add / update item in cart
// @route   POST /api/cart
// @access  Private
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, increment = false } = req.body;

  const found = await resolveCatalogItem(productId);
  if (!found) {
    res.status(404);
    throw new Error('Product not found');
  }

  const { doc, itemType } = found;
  const price = doc.discountPrice > 0 ? doc.discountPrice : doc.price;
  const qtyNum = Math.max(1, Number(quantity) || 1);

  const itemPayload = {
    product: doc._id,
    itemType,
    name: doc.name,
    image: doc.image || '',
    category: doc.category?.name || 'Shop',
    quantity: qtyNum,
    price,
  };

  let cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    cart = await Cart.create({
      user: req.user._id,
      items: [itemPayload],
    });
  } else {
    const itemIndex = cart.items.findIndex(
      (i) => i.product.toString() === doc._id.toString()
    );

    if (itemIndex > -1) {
      const nextQty = increment
        ? (cart.items[itemIndex].quantity || 1) + qtyNum
        : qtyNum;
      cart.items[itemIndex] = {
        ...itemPayload,
        quantity: nextQty,
      };
    } else {
      cart.items.push(itemPayload);
    }

    await cart.save();
  }

  res.json({ success: true, cart });
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
// @access  Private
const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    return res.json({ success: true, cart: { items: [], total: 0 } });
  }

  cart.items = cart.items.filter(
    (i) => i.product.toString() !== req.params.productId
  );

  await cart.save();
  res.json({ success: true, cart });
});

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { items: [] }
  );

  res.json({ success: true, message: 'Cart cleared', cart: { items: [], total: 0 } });
});

module.exports = { getCart, addToCart, removeFromCart, clearCart };
