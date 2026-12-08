const ActivityLog = require('../models/ActivityLog');

const logActivity = async ({
  req,
  admin,
  action,
  resource,
  resourceId = '',
  summary = '',
}) => {
  try {
    const actor = admin || req?.user;
    await ActivityLog.create({
      adminId: actor?._id || null,
      adminName: actor?.name || 'System',
      adminEmail: actor?.email || '',
      action,
      resource,
      resourceId: resourceId ? String(resourceId) : '',
      summary,
      ipAddress: req?.ip || req?.headers?.['x-forwarded-for'] || '',
    });
  } catch (err) {
    console.error('ActivityLog error (non-blocking):', err.message);
  }
};

module.exports = { logActivity };
