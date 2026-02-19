const Order = require('../../models/Order');
const Refund = require('../../models/Refund');

// GET ALL REFUND REQUESTS
exports.getAllRefundRequests = async (req, res, next) => {
  try {
    const refunds = await Refund.find()
      .populate('order')
      .populate('user', 'name email');

    res.status(200).json({
      success: true,
      count: refunds.length,
      data: refunds
    });
  } catch (error) {
    next(error);
  }
};

// APPROVE REFUND
exports.approveRefund = async (req, res, next) => {
  try {
    const refund = await Refund.findById(req.params.id);
    if (!refund) {
      return res.status(404).json({ message: 'Refund not found' });
    }

    refund.status = 'approved';
    refund.approvedAt = new Date();
    refund.approvedBy = req.user._id;
    await refund.save();

    await Order.findByIdAndUpdate(refund.order, {
      paymentStatus: 'refunded',
      status: 'returned'
    });

    res.status(200).json({
      success: true,
      message: 'Refund approved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// REJECT REFUND
exports.rejectRefund = async (req, res, next) => {
  try {
    const refund = await Refund.findById(req.params.id);
    if (!refund) {
      return res.status(404).json({ message: 'Refund not found' });
    }

    refund.status = 'rejected';
    refund.rejectedAt = new Date();
    refund.rejectedBy = req.user._id;
    refund.adminReason = req.body.reason || 'Rejected by admin';
    await refund.save();

    res.status(200).json({
      success: true,
      message: 'Refund rejected'
    });
  } catch (error) {
    next(error);
  }
};
