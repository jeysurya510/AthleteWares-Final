const Wishlist = require('../../models/Wishlist');
const Product = require('../../models/Product');

// @desc    Get user's wishlist
// @route   GET /api/v1/wishlist
// @access  Private
exports.getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user.id })
      .populate('items.product', 'name slug price discountPrice images brand meta.avgRating');

    // If wishlist doesn't exist, create empty one
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user.id, items: [] });
    }

    res.status(200).json({
      success: true,
      data: wishlist
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Add item to wishlist
// @route   POST /api/v1/wishlist/items
// @access  Private
exports.addToWishlist = async (req, res, next) => {
  try {
    const { productId, variant, notes } = req.body;

    // Validate product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Find or create wishlist
    let wishlist = await Wishlist.findOne({ user: req.user.id });

    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user.id });
    }

    // Check if item already exists in wishlist
    const existingItem = wishlist.items.find(item => 
      item.product.toString() === productId &&
      item.variant?.size === variant?.size &&
      item.variant?.color?.name === variant?.color?.name
    );

    if (existingItem) {
      return res.status(400).json({
        success: false,
        message: 'Item already in wishlist'
      });
    }

    // Add new item
    wishlist.items.push({
      product: productId,
      variant: variant || {},
      notes
    });

    await wishlist.save();

    // Update product wishlist count
    product.meta.wishlistCount += 1;
    await product.save();

    // Populate product details
    await wishlist.populate('items.product', 'name slug price discountPrice images brand');

    res.status(200).json({
      success: true,
      message: 'Item added to wishlist',
      data: wishlist
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from wishlist
// @route   DELETE /api/v1/wishlist/items/:itemId
// @access  Private
exports.removeFromWishlist = async (req, res, next) => {
  try {
    const { itemId } = req.params;

    const wishlist = await Wishlist.findOne({ user: req.user.id });
    
    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'Wishlist not found'
      });
    }

    const initialLength = wishlist.items.length;
    const removedItem = wishlist.items.find(item => item._id.toString() === itemId);
    
    wishlist.items = wishlist.items.filter(item => item._id.toString() !== itemId);
    
    if (wishlist.items.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in wishlist'
      });
    }

    await wishlist.save();

    // Update product wishlist count
    if (removedItem) {
      const product = await Product.findById(removedItem.product);
      if (product && product.meta.wishlistCount > 0) {
        product.meta.wishlistCount -= 1;
        await product.save();
      }
    }

    await wishlist.populate('items.product', 'name slug price discountPrice images brand');

    res.status(200).json({
      success: true,
      message: 'Item removed from wishlist',
      data: wishlist
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Move item from wishlist to cart
// @route   POST /api/v1/wishlist/items/:itemId/move-to-cart
// @access  Private
exports.moveToCart = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const { quantity = 1 } = req.body;

    // Get wishlist item
    const wishlist = await Wishlist.findOne({ user: req.user.id })
      .populate('items.product');
    
    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'Wishlist not found'
      });
    }

    const wishlistItem = wishlist.items.find(item => item._id.toString() === itemId);
    
    if (!wishlistItem) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in wishlist'
      });
    }

    // Import cart controller functions
    const Cart = require('../../models/Cart');
    
    // Find or create cart
    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      cart = await Cart.create({ user: req.user.id });
    }

    // Add item to cart
    const price = wishlistItem.product.discountPrice || wishlistItem.product.price;
    
    cart.items.push({
      product: wishlistItem.product._id,
      variant: wishlistItem.variant,
      quantity,
      price
    });

    await cart.save();

    // Remove from wishlist
    wishlist.items = wishlist.items.filter(item => item._id.toString() !== itemId);
    await wishlist.save();

    // Populate data
    await cart.populate('items.product', 'name slug price discountPrice images brand');
    await wishlist.populate('items.product', 'name slug price discountPrice images brand');

    res.status(200).json({
      success: true,
      message: 'Item moved to cart',
      data: {
        cart,
        wishlist
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Check if product is in wishlist
// @route   GET /api/v1/wishlist/check/:productId
// @access  Private
exports.checkInWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({ user: req.user.id });
    
    if (!wishlist) {
      return res.status(200).json({
        success: true,
        data: { inWishlist: false }
      });
    }

    const inWishlist = wishlist.items.some(item => 
      item.product.toString() === productId
    );

    res.status(200).json({
      success: true,
      data: { inWishlist }
    });

  } catch (error) {
    next(error);
  }
};