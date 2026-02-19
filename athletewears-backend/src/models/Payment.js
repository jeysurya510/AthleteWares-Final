const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  provider: { type: String, enum: ['razorpay'], required: true },
  method: { type: String }, // upi, card, netbanking, wallet

  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },

  status: {
    type: String,
    enum: ['created', 'paid', 'failed', 'refunded'],
    default: 'created'
  },

  providerOrderId: String,
  providerPaymentId: String,
  providerSignature: String,

  paidAt: Date,
  metadata: mongoose.Schema.Types.Mixed
}, { timestamps: true });

paymentSchema.index({ order: 1 });
paymentSchema.index({ providerOrderId: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
