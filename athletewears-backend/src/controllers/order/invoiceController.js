const Order = require('../../models/Order');
const generateInvoice = require('../../utils/pdf/invoiceGenerator');

exports.getInvoice = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Generate PDF
    const pdfBuffer = await generateInvoice(order);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=invoice-${order.orderNumber}.pdf`
    });

    res.send(pdfBuffer);

  } catch (error) {
    next(error);
  }
};
