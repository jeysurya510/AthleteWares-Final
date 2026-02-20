const Order = require('../../models/Order');
const OrderStatusHistory = require('../../models/OrderStatusHistory');
const Cart = require('../../models/Cart');
const Product = require('../../models/Product');
const User = require('../../models/User');
const { sendOrderPlacedEmail } = require('../../services/email/emailService');




// @desc    Create order from cart
// @route   POST /api/v1/orders
// @access  Private
exports.createOrder = async (req, res, next) => {
  const session = await Order.startSession();
  session.startTransaction();

  try {
    const {
      shippingAddress,
      billingAddress,
      paymentMethod,
      shippingMethod,
      customerNotes
    } = req.body;

    // Get user's cart
    const cart = await Cart.findOne({ user: req.user.id })
      .populate('items.product', 'name images price discountPrice variants')
      .session(session);

    if (!cart || cart.items.length === 0) {
      await session.abortTransaction();
      session.endSession();
      
      return res.status(400).json({
        success: false,
        message: 'Cart is empty'
      });
    }

    // Validate stock and prepare order items
    const orderItems = [];
    
    for (const cartItem of cart.items) {
      const product = cartItem.product;
      
      // Check if variant is in stock
      if (cartItem.variant && cartItem.variant.sku) {
        const variant = product.variants.find(v => v.sku === cartItem.variant.sku);
        
        if (!variant) {
          await session.abortTransaction();
          session.endSession();
          
          return res.status(400).json({
            success: false,
            message: `Variant not available for ${product.name}`
          });
        }
        
        if (variant.stock < cartItem.quantity) {
          await session.abortTransaction();
          session.endSession();
          
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for ${product.name}. Only ${variant.stock} available.`
          });
        }
        
        // Reduce stock
        variant.stock -= cartItem.quantity;
      } else {
        // For products without variants, check total stock
        const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
        
        if (totalStock < cartItem.quantity) {
          await session.abortTransaction();
          session.endSession();
          
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for ${product.name}`
          });
        }
        
        // Reduce from first available variant (simplified)
        for (const variant of product.variants) {
          if (variant.stock >= cartItem.quantity) {
            variant.stock -= cartItem.quantity;
            break;
          }
        }
      }
      
      // Save product stock changes
      await product.save({ session });
      
      // Prepare order item
      const unitPrice = product.discountPrice || product.price;
      const totalPrice = unitPrice * cartItem.quantity;
      
      orderItems.push({
        product: product._id,
        variant: cartItem.variant,
        productName: product.name,
        productImage: product.images[0]?.url || '',
        quantity: cartItem.quantity,
        unitPrice,
        totalPrice
      });
    }

    // Calculate totals
    const subtotal = cart.subtotal;
    const discount = cart.coupon?.discount || 0;
    const shippingCharge = shippingMethod?.cost || 0;
    const tax = 0; // Calculate based on location
    const total = subtotal + shippingCharge + tax - discount;

    // Create order
    const order = await Order.create([{
      user: req.user.id,
      items: orderItems,
      subtotal,
      discount,
      shippingCharge,
      tax,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      shippingMethod,
      customerNotes,
      status: 'pending'
    }], { session });

    // Clear user's cart
    cart.items = [];
    cart.coupon = null;
    cart.shippingMethod = null;
    await cart.save({ session });

    // Create status history
    await OrderStatusHistory.create([{
      order: order[0]._id,
      status: 'pending',
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
      changedBy: req.user.id,
      changedByType: 'customer',
      reason: 'Order placed'
    }], { session });

    await session.commitTransaction();
     // 🔔 Emit realtime event to admin
      const io = req.app.get("io");

      io.emit("newOrder", {
        _id: order[0]._id,
        orderNumber: order[0].orderNumber,
        total: order[0].total,
        status: order[0].status
      });
    session.endSession();

    // Populate order data
    const populatedOrder = await Order.findById(order[0]._id)
      .populate('items.product', 'name slug images');

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: populatedOrder
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

// @desc    Get user's orders
// @route   GET /api/v1/orders
// @access  Private
exports.getUserOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;

    const query = { user: req.user.id };
    
    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .sort('-orderedAt')
      .skip(skip)
      .limit(parseInt(limit))
      .populate('items.product', 'name slug images');

    const total = await Order.countDocuments(query);

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: orders
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/v1/orders/:id
// @access  Private
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product', 'name slug description images brand')
      .populate('user', 'name email phone');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user owns this order
    if (order.user._id.toString() !== req.user.id && req.user.role === 'customer') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order'
      });
    }

    // Get status history
    const statusHistory = await OrderStatusHistory.find({ order: order._id })
      .sort('createdAt');

    res.status(200).json({
      success: true,
      data: {
        order,
        statusHistory
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Cancel order
// @route   PUT /api/v1/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res, next) => {
  const session = await Order.startSession();
  session.startTransaction();

  try {
    const { reason } = req.body;
    
    const order = await Order.findById(req.params.id).session(session);

    if (!order) {
      await session.abortTransaction();
      session.endSession();
      
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user owns this order
    if (order.user.toString() !== req.user.id && req.user.role === 'customer') {
      await session.abortTransaction();
      session.endSession();
      
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this order'
      });
    }

    // Check if order can be cancelled
    if (!['pending', 'confirmed'].includes(order.status)) {
      await session.abortTransaction();
      session.endSession();
      
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled in ${order.status} status`
      });
    }

    // Update order status
    order.status = 'cancelled';
    order.cancellationReason = reason;
    order.cancelledAt = new Date();
    
    // Update payment status for paid orders
    if (order.paymentStatus === 'paid') {
      order.paymentStatus = 'refunded';
      order.refundedAt = new Date();
      order.refundAmount = order.total;
    }

    await order.save({ session });

    // Restock items
    for (const item of order.items) {
      const product = await Product.findById(item.product).session(session);
      
      if (product && item.variant && item.variant.sku) {
        const variant = product.variants.find(v => v.sku === item.variant.sku);
        if (variant) {
          variant.stock += item.quantity;
        }
      } else if (product) {
        // Restock to first variant (simplified)
        if (product.variants.length > 0) {
          product.variants[0].stock += item.quantity;
        }
      }
      
      if (product) {
        await product.save({ session });
      }
    }

    // Create status history
    await OrderStatusHistory.create([{
      order: order._id,
      status: 'cancelled',
      paymentStatus: order.paymentStatus,
      changedBy: req.user.id,
      changedByType: req.user.role === 'customer' ? 'customer' : 'admin',
      reason,
      notes: `Order cancelled by ${req.user.role}`
    }], { session });

    await session.commitTransaction();
      const io = req.app.get("io");

      io.emit("paymentUpdated", {
        _id: order._id,
        paymentStatus: order.paymentStatus
      });
    session.endSession();

    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully',
      data: order
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

// @desc    Track order
// @route   GET /api/v1/orders/:id/track
// @access  Private
exports.trackOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .select('orderNumber status shippingMethod orderedAt estimatedDeliveryDate');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user owns this order
    if (order.user.toString() !== req.user.id && req.user.role === 'customer') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to track this order'
      });
    }

    // Get status timeline
    const statusHistory = await OrderStatusHistory.find({ order: order._id })
      .select('status createdAt notes')
      .sort('createdAt');

    // Create timeline
    const timeline = statusHistory.map(history => ({
      status: history.status,
      date: history.createdAt,
      description: history.notes || `Order marked as ${history.status}`,
      isCurrent: history.status === order.status
    }));

    // Add estimated delivery
    if (order.shippingMethod?.estimatedDelivery) {
      timeline.push({
        status: 'estimated_delivery',
        date: order.shippingMethod.estimatedDelivery,
        description: 'Estimated delivery date',
        isCurrent: false
      });
    }

    res.status(200).json({
      success: true,
      data: {
        order: {
          orderNumber: order.orderNumber,
          status: order.status,
          orderedAt: order.orderedAt,
          shippingMethod: order.shippingMethod
        },
        timeline: timeline.sort((a, b) => new Date(a.date) - new Date(b.date))
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get order invoice
// @route   GET /api/v1/orders/:id/invoice
// @access  Private
exports.getInvoice = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('items.product', 'name sku');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user owns this order
    if (order.user._id.toString() !== req.user.id && req.user.role === 'customer') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this invoice'
      });
    }

    // Generate invoice data (in real app, generate PDF)
    const invoice = {
      invoiceNumber: `INV-${order.orderNumber}`,
      orderNumber: order.orderNumber,
      date: order.orderedAt,
      customer: {
        name: order.user.name,
        email: order.user.email,
        phone: order.user.phone,
        shippingAddress: order.shippingAddress,
        billingAddress: order.billingAddress
      },
      items: order.items.map(item => ({
        name: item.productName,
        sku: item.variant?.sku || item.product.sku,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: item.totalPrice
      })),
      summary: {
        subtotal: order.subtotal,
        discount: order.discount,
        shipping: order.shippingCharge,
        tax: order.tax,
        total: order.total
      },
      payment: {
        method: order.paymentMethod,
        status: order.paymentStatus,
        id: order.paymentId
      },
      company: {
        name: 'AthleteWears',
        address: '123 Sports Street, Chennai, Tamil Nadu 600001',
        phone: '+91 9876543210',
        email: 'info@athletewears.com',
        gst: '27AABCU9603R1ZM'
      }
    };

    res.status(200).json({
      success: true,
      data: invoice
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Request return
// @route   POST /api/v1/orders/:id/return
// @access  Private
exports.requestReturn = async (req, res, next) => {
  try {
    const { reason, items } = req.body;
    
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user owns this order
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // Check if order can be returned (within 7 days of delivery)
    if (order.status !== 'delivered') {
      return res.status(400).json({
        success: false,
        message: 'Only delivered orders can be returned'
      });
    }

    const deliveredDate = new Date(order.deliveredAt || order.updatedAt);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    if (deliveredDate < sevenDaysAgo) {
      return res.status(400).json({
        success: false,
        message: 'Return period (7 days) has expired'
      });
    }
    await sendOrderPlacedEmail(order, req.user);
    // Update order status
    order.status = 'returned';
    order.returnReason = reason;
    await order.save();

    // Create status history
    await OrderStatusHistory.create({
      order: order._id,
      status: 'returned',
      changedBy: req.user.id,
      changedByType: 'customer',
      reason,
      notes: 'Return requested by customer'
    });

    res.status(200).json({
      success: true,
      message: 'Return request submitted successfully',
      data: order
    });

    

  } catch (error) {
    next(error);
  }
};


