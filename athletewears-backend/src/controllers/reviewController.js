const Review = require('../models/Review');
const Order = require('../models/Order');
const Product = require('../models/Product');

// ⭐ Add Review
exports.addReview = async (req, res) => {
  const { productId, orderId, rating, comment } = req.body;

  // Check order belongs to user & delivered
  const order = await Order.findOne({
    _id: orderId,
    user: req.user._id,
    status: 'delivered'
  });

  if (!order) {
    return res.status(400).json({
      success: false,
      message: 'You can review only delivered products'
    });
  }

  const review = await Review.create({
    user: req.user._id,
    product: productId,
    order: orderId,
    rating,
    comment
  });

  await updateProductRating(productId);

  res.status(201).json({
    success: true,
    review
  });
};

// ⭐ Get reviews of product
exports.getProductReviews = async (req, res) => {
  const reviews = await Review.find({
    product: req.params.productId,
    isApproved: true
  }).populate('user', 'name');

  res.json({ success: true, reviews });
};

// ⭐ Admin delete review
exports.deleteReview = async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    return res.status(404).json({ message: 'Review not found' });
  }

  await review.deleteOne();
  await updateProductRating(review.product);

  res.json({ success: true, message: 'Review deleted' });
};

// 🔁 Update product rating
async function updateProductRating(productId) {
  const reviews = await Review.find({ product: productId });

  const reviewCount = reviews.length;
  const avgRating =
    reviewCount === 0
      ? 0
      : reviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount;

  await Product.findByIdAndUpdate(productId, {
    'meta.avgRating': avgRating.toFixed(1),
    'meta.reviewCount': reviewCount
  });
}
