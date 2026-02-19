const AuditLog = require('../../models/AuditLog');

exports.logAudit = async ({
  req,
  action,
  module,
  entityId,
  description,
  metadata = {}
}) => {
  try {
    await AuditLog.create({
      user: req.user?._id,
      role: req.user?.role,
      action,
      module,
      entityId,
      description,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      metadata
    });
  } catch (err) {
    console.error('Audit log failed:', err.message);
  }
};
