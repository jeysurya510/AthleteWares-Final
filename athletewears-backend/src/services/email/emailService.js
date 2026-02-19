const fs = require('fs');
const path = require('path');
const transporter = require('../../config/mailer');

// 🔧 Core reusable mail sender
const sendEmail = async ({ to, subject, template, data = {}, attachments = [] }) => {
  // 🔕 If mailer is disabled (development mode)
  if (!transporter) {
    console.log(`📧 Email skipped (development): ${subject}`);
    return;
  }

  const templatePath = path.join(__dirname, 'templates', template);

  let html = fs.readFileSync(templatePath, 'utf8');

  // Simple {{key}} replacement
  Object.keys(data).forEach(key => {
    html = html.replace(new RegExp(`{{${key}}}`, 'g'), data[key]);
  });

  await transporter.sendMail({
    from: `"AthleteWears" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
    attachments
  });
};

/* ===============================
   📦 ORDER PLACED EMAIL
================================ */
const sendOrderPlacedEmail = async (order, user) => {
  await sendEmail({
    to: user.email,
    subject: `Order Confirmed - ${order.orderNumber}`,
    template: 'orderPlaced.html',
    data: {
      name: user.name,
      orderNumber: order.orderNumber,
      total: order.total
    }
  });
};

/* ===============================
   💳 PAYMENT SUCCESS EMAIL
================================ */
const sendPaymentSuccessEmail = async (order, user) => {
  await sendEmail({
    to: user.email,
    subject: `Payment Successful - ${order.orderNumber}`,
    template: 'paymentSuccess.html',
    data: {
      name: user.name,
      orderNumber: order.orderNumber,
      total: order.total
    }
  });
};

/* ===============================
   🧾 INVOICE EMAIL (PDF)
================================ */
const sendInvoiceEmail = async (order, user, pdfBuffer) => {
  await sendEmail({
    to: user.email,
    subject: `Invoice - ${order.orderNumber}`,
    template: 'invoice.html',
    data: {
      name: user.name,
      orderNumber: order.orderNumber
    },
    attachments: [
      {
        filename: `invoice-${order.orderNumber}.pdf`,
        content: pdfBuffer
      }
    ]
  });
};

module.exports = {
  sendOrderPlacedEmail,
  sendPaymentSuccessEmail,
  sendInvoiceEmail
};
