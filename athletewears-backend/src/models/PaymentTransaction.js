const mongoose = require('mongoose');

const paymentTransactionSchema = new mongoose.Schema({
  payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment', required: true },
  event: String, // created, captured, failed, webhook
  payload: mongoose.Schema.Types.Mixed
}, { timestamps: true });

paymentTransactionSchema.index({ payment: 1 });
paymentTransactionSchema.index({ createdAt: -1 });

module.exports = mongoose.model('PaymentTransaction', paymentTransactionSchema);
