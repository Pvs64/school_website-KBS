const committeeService = require('../services/committeeService');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { sendSuccess, sendCreated, sendPaginated } = require('../utils/apiResponse');
const { logActivity } = require('../utils/activityLogger');

const getCommittees = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === 'admin' && req.query.includeAll === 'true';
  const result = await committeeService.listCommittees(req.query, isAdmin);
  return sendPaginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
  });
});

const createCommittee = asyncHandler(async (req, res) => {
  const created = await committeeService.createCommittee(req.body);
  await logActivity({
    req,
    action: 'CREATE',
    resource: 'Committee',
    resourceId: created._id,
    summary: `Created committee "${created.name}"`,
  });
  return sendCreated(res, created);
});

const updateCommittee = asyncHandler(async (req, res) => {
  const updated = await committeeService.updateCommittee(req.params.id, req.body);
  await logActivity({
    req,
    action: 'UPDATE',
    resource: 'Committee',
    resourceId: updated._id,
    summary: `Updated committee "${updated.name}"`,
  });
  return sendSuccess(res, updated);
});

const deleteCommittee = asyncHandler(async (req, res) => {
  const deleted = await committeeService.deleteCommittee(req.params.id);
  await logActivity({
    req,
    action: 'DELETE',
    resource: 'Committee',
    resourceId: req.params.id,
    summary: `Deleted committee "${deleted.name}"`,
  });
  return sendSuccess(res, undefined, { message: 'Committee deleted successfully' });
});

module.exports = {
  getCommittees,
  createCommittee,
  updateCommittee,
  deleteCommittee,
};
