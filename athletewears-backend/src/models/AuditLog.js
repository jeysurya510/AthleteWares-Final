const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  role: String,

  action: {
    type: String,
    required: true
  },

  module: {
    type: String,
    required: true
  },

  entityId: mongoose.Schema.Types.ObjectId,

  description: String,

  ipAddress: String,

  userAgent: String,

  metadata: mongoose.Schema.Types.Mixed

}, {
  timestamps: true
});

auditLogSchema.index({ module: 1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
