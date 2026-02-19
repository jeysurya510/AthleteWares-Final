const express = require('express');
const router = express.Router();

/**
 * =======================
 * ADMIN ROUTE IMPORTS
 * =======================
 */

// Auth
const adminAuthRoutes = require('./adminAuthRoutes');

// Core
const adminProductRoutes = require('./adminProductRoutes');
const adminOrderRoutes = require('./adminOrderRoutes');

// Finance
const adminInvoiceRoutes = require('./adminInvoiceRoutes');
const adminRefundRoutes = require('./adminRefundRoutes');

// Business
const adminInventoryRoutes = require('./adminInventoryRoutes');
const adminCouponRoutes = require('./adminCouponRoutes');
const adminReturnRoutes = require('./adminReturnRoutes');

// Analytics & Logs
const adminAnalyticsRoutes = require('./adminAnalyticsRoutes');
const adminAuditRoutes = require('./adminAuditRoutes');
const adminReportRoutes = require('./adminReportRoutes');
const adminSeoRoutes = require('./adminSeoRoutes');
const adminWarehouseRoutes = require('./adminWarehouseRoutes');
const adminWarehouseStockRoutes = require('./adminWarehouseStockRoutes');

/**
 * =======================
 * ADMIN ROUTE MOUNTS
 * =======================
 */

router.use('/auth', adminAuthRoutes);
router.use('/products', adminProductRoutes);
router.use('/orders', adminOrderRoutes);

router.use('/invoices', adminInvoiceRoutes);
router.use('/refunds', adminRefundRoutes);

router.use('/inventory', adminInventoryRoutes);
router.use('/coupons', adminCouponRoutes);
router.use('/returns', adminReturnRoutes);

router.use('/analytics', adminAnalyticsRoutes);
router.use('/audits', adminAuditRoutes);
router.use('/reports', adminReportRoutes);
router.use('/seo', adminSeoRoutes);
router.use('/warehouses', adminWarehouseRoutes);
router.use('/warehouse-stock', adminWarehouseStockRoutes);


module.exports = router;
