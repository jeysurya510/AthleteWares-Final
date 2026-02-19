const Order = require('../../models/Order');
const User = require('../../models/User');
const Product = require('../../models/Product');

/**
 * @desc    Admin dashboard analytics
 * @route   GET /api/admin/analytics/dashboard
 */
exports.getDashboardAnalytics = async (req, res, next) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'customer' });

    const revenueAgg = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, totalRevenue: { $sum: '$total' } } }
    ]);
    const totalRevenue = revenueAgg[0]?.totalRevenue || 0;

    const orderStatusStats = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const last7DaysSales = await Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(new Date().setDate(new Date().getDate() - 7))
          },
          paymentStatus: 'paid'
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const topProducts = await Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          soldQty: { $sum: '$items.quantity' }
        }
      },
      { $sort: { soldQty: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $project: {
          _id: 0,
          productId: '$product._id',
          name: '$product.name',
          soldQty: 1
        }
      }
    ]);

    const lowStockProducts = await Product.find({
      'variants.stock': { $lte: 5 }
    }).select('name variants.stock');

    res.status(200).json({
      success: true,
      data: {
        totalRevenue,
        totalOrders,
        totalUsers,
        orderStatusStats,
        last7DaysSales,
        topProducts,
        lowStockProducts
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Orders count over time (chart)
 * @route   GET /api/admin/analytics/orders-over-time
 */
exports.getOrdersOverTime = async (req, res, next) => {
  try {
    const data = await Order.aggregate([
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Revenue over time (chart)
 * @route   GET /api/admin/analytics/revenue-over-time
 */
exports.getRevenueOverTime = async (req, res, next) => {
  try {
    const data = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          revenue: { $sum: '$total' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
