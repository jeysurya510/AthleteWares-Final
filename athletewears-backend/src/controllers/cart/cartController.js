const Cart = require('../../models/Cart');
const Wishlist = require('../../models/Wishlist');
const Product = require('../../models/Product');

// @desc    Get user's cart
// @route   GET /api/v1/cart
// @access  Private
exports.getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id })
      .populate('items.product', 'name slug price discountPrice images brand')
      .populate('shippingAddress')
      .populate('billingAddress');

    // If cart doesn't exist, create empty one
    if (!cart) {
      cart = await Cart.create({ user: req.user.id, items: [] });
    }

    res.status(200).json({
      success: true,
      data: cart
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/v1/cart/items
// @access  Private
exports.addToCart = async (req, res, next) => {
  try {
    const { productId, variant, quantity = 1 } = req.body;

    // Validate product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Validate variant stock if variant is specified
    if (variant) {
      const productVariant = product.variants.find(v => 
        v.size === variant.size && 
        v.color.name === variant.color?.name
      );
      
      if (!productVariant) {
        return res.status(400).json({
          success: false,
          message: 'Selected variant not available'
        });
      }

      if (productVariant.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${productVariant.stock} items available in stock`
        });
      }
    }

    // Calculate price (use discountPrice if available)
    const price = product.discountPrice || product.price;

    // Find or create cart
    let cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      cart = await Cart.create({ user: req.user.id });
    }

    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(item => {
      if (!variant) return item.product.toString() === productId;
      
      return item.product.toString() === productId &&
             item.variant.size === variant.size &&
             item.variant.color?.name === variant.color?.name;
    });

    if (existingItemIndex > -1) {
      // Update quantity of existing item
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      cart.items.push({
        product: productId,
        variant: variant || {},
        quantity,
        price
      });
    }

    await cart.save();

    // Populate product details
    await cart.populate('items.product', 'name slug price discountPrice images brand');

    res.status(200).json({
      success: true,
      message: 'Item added to cart',
      data: cart
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/v1/cart/items/:itemId
// @access  Private
exports.updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const { itemId } = req.params;

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be at least 1'
      });
    }

    const cart = await Cart.findOne({ user: req.user.id });
    
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    const itemIndex = cart.items.findIndex(item => item._id.toString() === itemId);
    
    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in cart'
      });
    }

    // Check stock if variant is specified
    const item = cart.items[itemIndex];
    if (item.variant && item.variant.sku) {
      const product = await Product.findById(item.product);
      if (product) {
        const productVariant = product.variants.find(v => v.sku === item.variant.sku);
        if (productVariant && productVariant.stock < quantity) {
          return res.status(400).json({
            success: false,
            message: `Only ${productVariant.stock} items available in stock`
          });
        }
      }
    }

    cart.items[itemIndex].quantity = quantity;
    await cart.save();

    await cart.populate('items.product', 'name slug price discountPrice images brand');

    res.status(200).json({
      success: true,
      message: 'Cart item updated',
      data: cart
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/v1/cart/items/:itemId
// @access  Private
exports.removeCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;

    const cart = await Cart.findOne({ user: req.user.id });
    
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    const initialLength = cart.items.length;
    cart.items = cart.items.filter(item => item._id.toString() !== itemId);
    
    if (cart.items.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in cart'
      });
    }

    await cart.save();
    await cart.populate('items.product', 'name slug price discountPrice images brand');

    res.status(200).json({
      success: true,
      message: 'Item removed from cart',
      data: cart
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Clear cart
// @route   DELETE /api/v1/cart
// @access  Private
exports.clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOneAndUpdate(
      { user: req.user.id },
      { items: [] },
      { new: true }
    );

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Cart cleared',
      data: cart
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Apply coupon to cart
// @route   POST /api/v1/cart/coupon
// @access  Private
exports.applyCoupon = async (req, res, next) => {
  try {
    const { couponCode } = req.body;

    // TODO: Implement actual coupon validation
    // For now, we'll use a mock coupon
    const validCoupons = {
      'WELCOME10': { discount: 10, discountType: 'percentage' },
      'FLAT100': { discount: 100, discountType: 'fixed' }
    };

    const coupon = validCoupons[couponCode.toUpperCase()];

    if (!coupon) {
      return res.status(400).json({
        success: false,
        message: 'Invalid coupon code'
      });
    }

    const cart = await Cart.findOneAndUpdate(
      { user: req.user.id },
      { coupon: { code: couponCode.toUpperCase(), ...coupon } },
      { new: true }
    ).populate('items.product', 'name slug price discountPrice images brand');

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Coupon applied successfully',
      data: cart
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Remove coupon from cart
// @route   DELETE /api/v1/cart/coupon
// @access  Private
exports.removeCoupon = async (req, res, next) => {
  try {
    const cart = await Cart.findOneAndUpdate(
      { user: req.user.id },
      { coupon: null },
      { new: true }
    ).populate('items.product', 'name slug price discountPrice images brand');

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Coupon removed',
      data: cart
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get cart summary (for header/mini-cart)
// @route   GET /api/v1/cart/summary
// @access  Private
exports.getCartSummary = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id })
      .populate('items.product', 'name slug price discountPrice images');

    if (!cart) {
      return res.status(200).json({
        success: true,
        data: {
          itemCount: 0,
          subtotal: 0,
          total: 0,
          items: []
        }
      });
    }

    res.status(200).json({
      success: true,
      data: {
        itemCount: cart.itemCount,
        subtotal: cart.subtotal,
        total: cart.total,
        items: cart.items.slice(0, 3) // Return only first 3 items for summary
      }
    });

  } catch (error) {
    next(error);
  }
};