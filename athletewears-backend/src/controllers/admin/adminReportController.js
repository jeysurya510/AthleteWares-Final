const Order = require('../../models/Order');
const Product = require('../../models/Product');
const { getDateRange } = require('../../utils/dateUtils');
const { generateExcel } = require('../../utils/excelGenerator');

// @desc    Sales summary report
// @route   GET /api/admin/reports/sales
exports.getSalesReport = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const dateFilter = getDateRange(from, to);

    const report = await Order.aggregate([
      { $match: { createdAt: dateFilter, paymentStatus: 'paid' } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$total' },
          totalDiscount: { $sum: '$discount' }
        }
      }
    ]);

    res.json({
      success: true,
      data: report[0] || {
        totalOrders: 0,
        totalRevenue: 0,
        totalDiscount: 0
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Orders report
// @route   GET /api/admin/reports/orders
exports.getOrdersReport = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const dateFilter = getDateRange(from, to);

    const orders = await Order.find({ createdAt: dateFilter })
      .select('orderNumber status total paymentStatus createdAt')
      .sort('-createdAt');

    res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Top selling products
// @route   GET /api/admin/reports/top-products
exports.getTopProducts = async (req, res, next) => {
  try {
    const products = await Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          soldQty: { $sum: '$items.quantity' }
        }
      },
      { $sort: { soldQty: -1 } },
      { $limit: 10 },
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
          name: '$product.name',
          soldQty: 1
        }
      }
    ]);

    res.json({
      success: true,
      data: products
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Export orders report to Excel
// @route   GET /api/admin/reports/export
exports.exportOrdersExcel = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const dateFilter = getDateRange(from, to);

    const orders = await Order.find({ createdAt: dateFilter })
      .select('orderNumber total status paymentStatus createdAt');

    const buffer = await generateExcel(orders);

    res.setHeader(
      'Content-Disposition',
      'attachment; filename=orders-report.xlsx'
    );
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );

    res.send(buffer);
  } catch (err) {
    next(err);
  }
};
