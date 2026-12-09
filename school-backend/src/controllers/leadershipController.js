const leadershipService = require('../services/leadershipService');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { sendSuccess, sendCreated, sendPaginated } = require('../utils/apiResponse');
const { logActivity } = require('../utils/activityLogger');

const getLeadership = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === 'admin' && req.query.includeAll === 'true';
  const result = await leadershipService.listLeadership(req.query, isAdmin);
  return sendPaginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
  });
});

const createLeadership = asyncHandler(async (req, res) => {
  const created = await leadershipService.createLeadership(req.body, req.file);
  await logActivity({
    req,
    action: 'CREATE',
    resource: 'Leadership',
    resourceId: created._id,
    summary: `Added leadership profile for ${created.name}`,
  });
  return sendCreated(res, created);
});

const updateLeadership = asyncHandler(async (req, res) => {
  const updated = await leadershipService.updateLeadership(req.params.id, req.body, req.file);
  await logActivity({
    req,
    action: 'UPDATE',
    resource: 'Leadership',
    resourceId: updated._id,
    summary: `Updated leadership profile for ${updated.name}`,
  });
  return sendSuccess(res, updated);
});

const deleteLeadership = asyncHandler(async (req, res) => {
  const deleted = await leadershipService.deleteLeadership(req.params.id);
  await logActivity({
    req,
    action: 'DELETE',
    resource: 'Leadership',
    resourceId: req.params.id,
    summary: `Deleted leadership profile for ${deleted.name}`,
  });
  return sendSuccess(res, undefined, { message: 'Leadership profile deleted' });
});

module.exports = {
  getLeadership,
  createLeadership,
  updateLeadership,
  deleteLeadership,
};
