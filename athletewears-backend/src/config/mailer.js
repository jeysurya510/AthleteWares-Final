const nodemailer = require('nodemailer');

let transporter = null;

// 🔕 Skip mailer completely in development
if (process.env.NODE_ENV === 'development') {
  console.log('📧 Mailer disabled (development mode)');
} else {
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
}

module.exports = transporter;
