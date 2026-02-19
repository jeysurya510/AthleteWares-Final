const express = require('express');
const router = express.Router();

// Import route files
const authRoutes = require('./authRoutes');
const invoiceRoutes = require('./invoiceRoutes');
const paymentRoutes = require('./paymentRoutes');
const productRoutes = require('./productRoutes');
const categoryRoutes = require('./categoryRoutes');
const cartRoutes = require('./cartRoutes');
const wishlistRoutes = require('./wishlistRoutes');
const orderRoutes = require('./orderRoutes');
const couponRoutes = require('./couponRoutes');
const webhookRoutes = require('./webhookRoutes');
const refundRoutes = require('./refundRoutes');
const addressRoutes = require('./addressRoutes');
const reviewRoutes = require('./reviewRoutes');
const returnRoutes = require('./returnRoutes');
const notificationRoutes = require('./notificationRoutes');
const seoRoutes = require('./seoRoutes');


// Mount routes
router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/cart', cartRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/orders', orderRoutes);
router.use('/payment', paymentRoutes);
router.use('/invoices', invoiceRoutes);
router.use('/coupons', couponRoutes);
router.use('/webhook', webhookRoutes);
router.use('/refund', refundRoutes);
router.use('/addresses', addressRoutes);
router.use('/reviews', reviewRoutes);
router.use('/returns', returnRoutes);
router.use('/notifications', notificationRoutes);
router.use('/seo', seoRoutes);



module.exports = router;