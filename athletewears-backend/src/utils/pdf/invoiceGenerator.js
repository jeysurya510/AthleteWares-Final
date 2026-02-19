const PDFDocument = require('pdfkit');

module.exports = (order) => {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ margin: 40 });
    const buffers = [];

    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {
      resolve(Buffer.concat(buffers));
    });

    doc.fontSize(20).text('ATHLETEWEARS INVOICE', { align: 'center' });
    doc.moveDown();

    doc.fontSize(12).text(`Order No: ${order.orderNumber}`);
    doc.text(`Customer: ${order.user.name}`);
    doc.text(`Date: ${new Date(order.createdAt).toDateString()}`);
    doc.moveDown();

    order.items.forEach((item, index) => {
      doc.text(
        `${index + 1}. ${item.productName}  x${item.quantity}  ₹${item.totalPrice}`
      );
    });

    doc.moveDown();
    doc.fontSize(14).text(`Total Amount: ₹${order.total}`, { align: 'right' });

    doc.end();
  });
};
