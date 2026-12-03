const AuditLog = require('../models/AuditLog');

exports.log = async (action, req, userId, meta = {}) => {
  try {
    await AuditLog.create({
      action,
      user: userId,
      ip: req?.ip,
      userAgent: req?.headers?.['user-agent'],
      meta,
    });
  } catch (e) {
    console.error('Audit log failed:', e.message);
  }
};
