const { logAudit } = require('../services/audit/auditLogger');

exports.audit = ({ action, module }) => {
  return async (req, res, next) => {
    res.on('finish', async () => {
      if (res.statusCode < 400) {
        await logAudit({
          req,
          action,
          module,
          entityId: req.params?.id,
          description: `${action} performed on ${module}`
        });
      }
    });
    next();
  };
};
