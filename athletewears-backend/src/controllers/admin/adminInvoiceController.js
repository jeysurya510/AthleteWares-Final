const Order = require('../../models/Order');
const generateInvoice = require('../../utils/pdf/invoiceGenerator');

exports.downloadInvoiceAdmin = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.orderId)
      .populate('user');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const filePath = await generateInvoice(order);
    res.download(filePath);
  } catch (err) {
    next(err);
  }
};
