const AuditLog = require('../../models/AuditLog');

// @desc    Get audit logs
// @route   GET /api/admin/audits
exports.getAuditLogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, module, action } = req.query;

    const query = {};
    if (module) query.module = module;
    if (action) query.action = action;

    const logs = await AuditLog.find(query)
      .populate('user', 'name email role')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await AuditLog.countDocuments(query);

    res.json({
      success: true,
      total,
      data: logs
    });

  } catch (error) {
    next(error);
  }
};
