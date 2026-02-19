const Return = require('../../models/Return');

// ADMIN – all return requests
exports.getAllReturns = async (req, res, next) => {
  try {
    const returns = await Return.find()
      .populate('user', 'name email')
      .populate('order', 'orderNumber total')
      .sort('-createdAt');

    res.json({ success: true, data: returns });
  } catch (err) {
    next(err);
  }
};

// ADMIN – update return status
exports.updateReturnStatus = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;

    const updated = await Return.findByIdAndUpdate(
      req.params.id,
      { status, adminNote },
      { new: true }
    );

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};
